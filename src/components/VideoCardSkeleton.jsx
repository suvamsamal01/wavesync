function VideoCardSkeleton({ layout = 'grid' }) {
  if (layout === 'row') {
    return (
      <div className="flex items-center gap-3 rounded-xl p-2">
        <div className="skeleton h-14 w-24 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-3/4 rounded-full" />
          <div className="skeleton h-3 w-1/2 rounded-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl glass">
      <div className="skeleton aspect-video w-full" />
      <div className="flex flex-col gap-2 p-3">
        <div className="skeleton h-3.5 w-full rounded-full" />
        <div className="skeleton h-3.5 w-2/3 rounded-full" />
        <div className="skeleton h-3 w-1/3 rounded-full" />
      </div>
    </div>
  )
}

export default VideoCardSkeleton
