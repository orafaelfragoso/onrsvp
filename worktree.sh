#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$ROOT_DIR/.env.worktree.local"
POSTGRES_CONTAINER="onrsvp-postgres"
POSTGRES_URL_PREFIX="postgresql://postgres:postgres@localhost:5432"
DB_PREFIX="onrsvp_"
PORT_MIN=3100
PORT_RANGE=900

usage() {
  cat <<'EOF'
Usage: ./worktree.sh <command>

Commands:
  init      Create per-worktree env + databases, then run Prisma setup
  destroy   Drop per-worktree databases and remove .env.worktree.local
EOF
}

require_command() {
  local command_name="$1"

  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Missing required command: %s\n' "$command_name" >&2
    exit 1
  fi
}

ensure_dependencies() {
  require_command docker
  require_command bun
  require_command git
  require_command cksum
  require_command lsof
}

install_dependencies() {
  if [[ -f "$ROOT_DIR/bun.lock" ]]; then
    (cd "$ROOT_DIR" && bun install --frozen-lockfile --ignore-scripts)
  else
    (cd "$ROOT_DIR" && bun install --ignore-scripts)
  fi

  if [[ ! -x "$ROOT_DIR/node_modules/.bin/prisma" ]]; then
    printf 'Local Prisma CLI missing after bun install\n' >&2
    exit 1
  fi
}

run_local_prisma() {
  local prisma_command="$1"

  (cd "$ROOT_DIR" && ./node_modules/.bin/prisma $prisma_command)
}

run_psql() {
  local sql="$1"

  docker exec -i "$POSTGRES_CONTAINER" psql -v ON_ERROR_STOP=1 -U postgres -d postgres -tAc "$sql"
}

ensure_postgres_running() {
  docker compose up -d >/dev/null

  local health_status
  health_status="$(docker inspect -f '{{.State.Health.Status}}' "$POSTGRES_CONTAINER" 2>/dev/null || true)"

  until [[ "$health_status" == 'healthy' ]]; do
    sleep 2
    health_status="$(docker inspect -f '{{.State.Health.Status}}' "$POSTGRES_CONTAINER" 2>/dev/null || true)"
  done
}

current_slug() {
  local branch_name
  local parent_dir_name
  branch_name="$(git -C "$ROOT_DIR" symbolic-ref --quiet --short HEAD 2>/dev/null || true)"

  if [[ -z "$branch_name" ]]; then
    branch_name="$(git -C "$ROOT_DIR" rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
  fi

  if [[ -z "$branch_name" || "$branch_name" == 'HEAD' ]]; then
    parent_dir_name="$(basename "$(dirname "$ROOT_DIR")")"
    branch_name="${parent_dir_name}_$(basename "$ROOT_DIR")"
  fi

  printf '%s' "$branch_name" \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/_/g; s/_+/_/g; s/^_+//; s/_+$//'
}

port_is_free() {
  local port="$1"

  ! lsof -iTCP:"$port" -sTCP:LISTEN -Pn >/dev/null 2>&1
}

pick_port() {
  local slug="$1"
  local checksum
  local base_port
  local offset=0
  local candidate_port

  checksum="$(printf '%s' "$slug" | cksum | awk '{print $1}')"
  base_port=$((PORT_MIN + checksum % PORT_RANGE))

  while (( offset < PORT_RANGE )); do
    candidate_port=$((PORT_MIN + ((base_port - PORT_MIN + offset) % PORT_RANGE)))

    if port_is_free "$candidate_port"; then
      printf '%s' "$candidate_port"
      return
    fi

    offset=$((offset + 1))
  done

  printf 'No free worktree port found in range %s-%s\n' "$PORT_MIN" "$((PORT_MIN + PORT_RANGE - 1))" >&2
  exit 1
}

read_env_file() {
  if [[ -f "$ENV_FILE" ]]; then
    set -a
    # shellcheck disable=SC1090
    source "$ENV_FILE"
    set +a
  fi
}

database_url_for() {
  local database_name="$1"

  printf '%s/%s?schema=public' "$POSTGRES_URL_PREFIX" "$database_name"
}

extract_database_name() {
  local database_url="$1"
  local path_part="${database_url#${POSTGRES_URL_PREFIX}/}"

  printf '%s' "${path_part%%\?*}"
}

validate_database_name() {
  local database_name="$1"

  [[ "$database_name" =~ ^${DB_PREFIX}[a-z0-9_]+(_test)?(_shadow)?$ ]]
}

validate_database_url() {
  local database_url="$1"

  [[ "$database_url" =~ ^${POSTGRES_URL_PREFIX//\//\/}/${DB_PREFIX}[a-z0-9_]+(_test)?(_shadow)?\?schema=public$ ]]
}

extract_port_from_url() {
  local app_url="$1"

  if [[ "$app_url" =~ ^http://localhost:([0-9]+)$ ]]; then
    printf '%s' "${BASH_REMATCH[1]}"
  else
    return 1
  fi
}

validate_port() {
  local port="$1"

  [[ "$port" =~ ^[0-9]+$ ]] && (( 10#$port >= 1 && 10#$port <= 65535 ))
}

ensure_database_exists() {
  local database_name="$1"
  local exists

  exists="$(run_psql "SELECT 1 FROM pg_database WHERE datname = '${database_name}'")"

  if [[ "$exists" != '1' ]]; then
    run_psql "CREATE DATABASE \"${database_name}\""
  fi
}

terminate_database_connections() {
  local database_name="$1"

  run_psql "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${database_name}' AND pid <> pg_backend_pid()" >/dev/null
}

drop_database_if_exists() {
  local database_name="$1"

  run_psql "DROP DATABASE IF EXISTS \"${database_name}\""
}

write_env_file() {
  local database_url="$1"
  local test_database_url="$2"
  local shadow_database_url="$3"
  local app_port="$4"
  local auth_secret="$5"

  cat >"$ENV_FILE" <<EOF
DATABASE_URL="$database_url"
TEST_DATABASE_URL="$test_database_url"
SHADOW_DATABASE_URL="$shadow_database_url"
BETTER_AUTH_SECRET="$auth_secret"
PORT="$app_port"
BETTER_AUTH_URL="http://localhost:$app_port"
NEXT_PUBLIC_APP_URL="http://localhost:$app_port"
EOF
}

init_worktree() {
  local slug
  local main_database_name
  local test_database_name
  local shadow_database_name
  local database_url
  local test_database_url
  local shadow_database_url
  local app_port
  local auth_secret
  local existing_port="${PORT:-}"
  local existing_better_auth_url="${BETTER_AUTH_URL:-}"
  local existing_public_app_url="${NEXT_PUBLIC_APP_URL:-}"
  local url_port=''

  slug="$(current_slug)"

  if [[ -z "$slug" ]]; then
    printf 'Could not derive worktree slug\n' >&2
    exit 1
  fi

  main_database_name="${DB_PREFIX}${slug}"
  test_database_name="${main_database_name}_test"
  shadow_database_name="${main_database_name}_shadow"
  database_url="$(database_url_for "$main_database_name")"
  test_database_url="$(database_url_for "$test_database_name")"
  shadow_database_url="$(database_url_for "$shadow_database_name")"

  if [[ -n "${DATABASE_URL:-}" ]]; then
    if ! validate_database_url "$DATABASE_URL"; then
      printf 'Refusing to use unmanaged DATABASE_URL in %s\n' "$ENV_FILE" >&2
      exit 1
    fi

    database_url="$DATABASE_URL"
    main_database_name="$(extract_database_name "$DATABASE_URL")"
  fi

  if [[ -n "${SHADOW_DATABASE_URL:-}" ]]; then
    if ! validate_database_url "$SHADOW_DATABASE_URL"; then
      printf 'Refusing to use unmanaged SHADOW_DATABASE_URL in %s\n' "$ENV_FILE" >&2
      exit 1
    fi

    shadow_database_url="$SHADOW_DATABASE_URL"
    shadow_database_name="$(extract_database_name "$SHADOW_DATABASE_URL")"
  fi

  if [[ -n "${TEST_DATABASE_URL:-}" ]]; then
    if ! validate_database_url "$TEST_DATABASE_URL"; then
      printf 'Refusing to use unmanaged TEST_DATABASE_URL in %s\n' "$ENV_FILE" >&2
      exit 1
    fi

    test_database_url="$TEST_DATABASE_URL"
    test_database_name="$(extract_database_name "$TEST_DATABASE_URL")"
  fi

  if [[ -n "$existing_better_auth_url" && -n "$existing_public_app_url" && "$existing_better_auth_url" != "$existing_public_app_url" ]]; then
    printf 'BETTER_AUTH_URL and NEXT_PUBLIC_APP_URL must match in %s\n' "$ENV_FILE" >&2
    exit 1
  fi

  if [[ -n "$existing_port" ]] && ! validate_port "$existing_port"; then
    printf 'Invalid PORT in %s\n' "$ENV_FILE" >&2
    exit 1
  fi

  if [[ -n "$existing_better_auth_url" ]]; then
    if ! url_port="$(extract_port_from_url "$existing_better_auth_url")"; then
      printf 'Invalid BETTER_AUTH_URL in %s\n' "$ENV_FILE" >&2
      exit 1
    fi
  elif [[ -n "$existing_public_app_url" ]]; then
    if ! url_port="$(extract_port_from_url "$existing_public_app_url")"; then
      printf 'Invalid NEXT_PUBLIC_APP_URL in %s\n' "$ENV_FILE" >&2
      exit 1
    fi
  fi

  if [[ -n "$existing_port" && -n "$url_port" && "$existing_port" != "$url_port" ]]; then
    printf 'PORT, BETTER_AUTH_URL, and NEXT_PUBLIC_APP_URL must agree in %s\n' "$ENV_FILE" >&2
    exit 1
  fi

  if [[ -n "$existing_port" ]]; then
    app_port="$existing_port"
  elif [[ -n "$url_port" ]]; then
    app_port="$url_port"
  else
    app_port="$(pick_port "$slug")"
  fi

  if [[ -z "$app_port" ]] || ! [[ "$app_port" =~ ^[0-9]+$ ]]; then
    printf 'Invalid app port derived for worktree\n' >&2
    exit 1
  fi

  if [[ -z "$existing_better_auth_url" && -z "$existing_public_app_url" ]] && ! port_is_free "$app_port"; then
    app_port="$(pick_port "${slug}_${app_port}")"
  fi

  auth_secret="${BETTER_AUTH_SECRET:-development-secret-that-is-at-least-thirty-two-characters}"

  write_env_file "$database_url" "$test_database_url" "$shadow_database_url" "$app_port" "$auth_secret"
  read_env_file

  install_dependencies
  ensure_database_exists "$main_database_name"
  ensure_database_exists "$test_database_name"
  ensure_database_exists "$shadow_database_name"

  run_local_prisma 'generate'
  run_local_prisma 'db push'

  cat <<EOF
Initialized worktree.
Slug: $slug
Database: $main_database_name
Test database: $test_database_name
Shadow database: $shadow_database_name
App URL: http://localhost:$app_port
Env file: $ENV_FILE
EOF
}

destroy_worktree() {
  local slug
  local database_url
  local shadow_database_url
  local main_database_name
  local test_database_url
  local test_database_name
  local shadow_database_name

  slug="$(current_slug)"
  database_url="$(database_url_for "${DB_PREFIX}${slug}")"
  test_database_url="$(database_url_for "${DB_PREFIX}${slug}_test")"
  shadow_database_url="$(database_url_for "${DB_PREFIX}${slug}_shadow")"

  if [[ -f "$ENV_FILE" ]]; then
    read_env_file
    database_url="${DATABASE_URL:-$database_url}"
    test_database_url="${TEST_DATABASE_URL:-$test_database_url}"
    shadow_database_url="${SHADOW_DATABASE_URL:-$shadow_database_url}"
  fi

  if ! validate_database_url "$database_url" || ! validate_database_url "$test_database_url" || ! validate_database_url "$shadow_database_url"; then
    printf 'Refusing to drop unmanaged databases\n' >&2
    exit 1
  fi

  main_database_name="$(extract_database_name "$database_url")"
  test_database_name="$(extract_database_name "$test_database_url")"
  shadow_database_name="$(extract_database_name "$shadow_database_url")"

  if ! validate_database_name "$main_database_name" || ! validate_database_name "$test_database_name" || ! validate_database_name "$shadow_database_name"; then
    printf 'Refusing to drop unmanaged databases\n' >&2
    exit 1
  fi

  terminate_database_connections "$shadow_database_name"
  terminate_database_connections "$test_database_name"
  terminate_database_connections "$main_database_name"
  drop_database_if_exists "$shadow_database_name"
  drop_database_if_exists "$test_database_name"
  drop_database_if_exists "$main_database_name"
  rm -f "$ENV_FILE"

  cat <<EOF
Destroyed worktree resources.
Database: $main_database_name
Test database: $test_database_name
Shadow database: $shadow_database_name
Removed: $ENV_FILE
EOF
}

main() {
  local command_name="${1:-}"

  if [[ -z "$command_name" ]]; then
    usage
    exit 1
  fi

  ensure_dependencies

  case "$command_name" in
    init)
      read_env_file
      ensure_postgres_running
      init_worktree
      ;;
    destroy)
      ensure_postgres_running
      destroy_worktree
      ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
