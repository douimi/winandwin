export default function Loading() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="skeleton h-10 w-56" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="skeleton h-96 rounded-xl" />
        <div className="skeleton h-96 rounded-xl" />
      </div>
    </div>
  )
}
