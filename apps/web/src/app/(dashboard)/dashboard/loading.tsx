/** Title and two blocks: every dashboard page starts this way. */
export default function Loading() {
  return (
    <div role="status" aria-label="Chargement" className="space-y-6">
      <div className="space-y-2">
        <div className="skeleton h-9 w-72 max-w-full" />
        <div className="skeleton h-5 w-56" />
      </div>
      <div className="skeleton h-44 rounded-xl!" />
      <div className="skeleton h-72 rounded-xl!" />
    </div>
  )
}
