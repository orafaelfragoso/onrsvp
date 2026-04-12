export default async function PublicRsvpPage({
  params,
}: {
  params: Promise<{ shareSlug: string }>
}) {
  await params

  return <main className="min-h-screen" />
}
