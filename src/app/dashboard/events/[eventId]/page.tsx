export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  await params

  return <main className="min-h-screen" />
}
