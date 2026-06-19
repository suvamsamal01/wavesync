import { useState } from 'react'
import { HiOutlineClock, HiOutlineTrash } from 'react-icons/hi2'
import VideoCard from '../components/VideoCard'
import { useLibrary } from '../hooks/useLibrary'
import { formatTimestamp } from '../utils/formatters'

function History() {
  const { history, clearHistory } = useLibrary()
  const [confirmingClear, setConfirmingClear] = useState(false)

  function handleClearClick() {
    if (confirmingClear) {
      clearHistory()
      setConfirmingClear(false)
    } else {
      setConfirmingClear(true)
      setTimeout(() => setConfirmingClear(false), 4000)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            History
          </h1>
          <p className="mt-1 text-sm text-white/45">
            {history.length} recently played {history.length === 1 ? 'track' : 'tracks'}
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={handleClearClick}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              confirmingClear
                ? 'bg-accent-magenta/20 text-accent-magenta'
                : 'glass text-white/70 hover:bg-white/10'
            }`}
          >
            <HiOutlineTrash className="h-4 w-4" />
            {confirmingClear ? 'Confirm clear?' : 'Clear history'}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <div className="glass mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineClock className="h-7 w-7 text-white/40" />
          </div>
          <p className="font-display text-lg font-semibold text-white">
            No listening history yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-white/45">
            Tracks you play will show up here so you can easily find them
            again.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-1">
          {history.map((video) => (
            <div key={video.id} className="flex items-center gap-2">
              <div className="flex-1">
                <VideoCard video={video} queue={history} layout="row" />
              </div>
              <span className="hidden w-28 shrink-0 text-right text-xs text-white/35 sm:block">
                {formatTimestamp(video.playedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default History
