import { motion, AnimatePresence } from 'framer-motion'
import {
  HiPlay,
  HiPause,
  HiBackward,
  HiForward,
  HiChevronUp,
  HiXMark,
  HiHeart,
  HiOutlineHeart,
} from 'react-icons/hi2'
import { usePlayer } from '../hooks/usePlayer'
import { useLibrary } from '../hooks/useLibrary'
import { formatTime } from '../utils/formatters'
import AudioVisualizer from './AudioVisualizer'

/**
 * Floating mini player shown at the bottom of the screen whenever a
 * track is loaded and the full player is minimized.
 */
function MiniPlayer() {
  const {
    currentVideo,
    isPlaying,
    togglePlay,
    playNext,
    playPrevious,
    progress,
    duration,
    expandPlayer,
    closePlayer,
    isExpanded,
    queue,
  } = usePlayer()
  const { isFavorite, toggleFavorite } = useLibrary()

  if (!currentVideo || isExpanded) return null

  const favorited = isFavorite(currentVideo.id)
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 80 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="fixed bottom-3 left-3 right-3 z-40 sm:bottom-4 sm:left-auto sm:right-4 sm:w-96"
      >
        <div className="glass-strong overflow-hidden rounded-2xl shadow-glass">
          <div className="h-0.5 w-full bg-white/10">
            <div
              className="h-full bg-brand-gradient transition-[width] duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center gap-3 p-3">
            <button
              type="button"
              onClick={expandPlayer}
              className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-base-800"
              aria-label="Expand player"
            >
              {currentVideo.thumbnail ? (
                <img
                  src={currentVideo.thumbnail}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-base-700" />
              )}
            </button>

            <button
              type="button"
              onClick={expandPlayer}
              className="min-w-0 flex-1 text-left"
              aria-label="Expand player"
            >
              <p className="truncate text-sm font-medium text-white/90">
                {currentVideo.title}
              </p>
              <p className="truncate text-xs text-white/45">
                {currentVideo.channelTitle}
              </p>
            </button>

            <div className="hidden items-center sm:flex">
              <AudioVisualizer isPlaying={isPlaying} size="sm" />
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => toggleFavorite(currentVideo)}
                className="hidden rounded-full p-2 text-white/60 transition-colors hover:text-accent-magenta sm:flex"
                aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                {favorited ? (
                  <HiHeart className="h-4 w-4 text-accent-magenta" />
                ) : (
                  <HiOutlineHeart className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={playPrevious}
                disabled={queue.length < 2}
                className="rounded-full p-2 text-white/70 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Previous track"
              >
                <HiBackward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <HiPause className="h-4 w-4" />
                ) : (
                  <HiPlay className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                disabled={queue.length < 2}
                className="rounded-full p-2 text-white/70 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Next track"
              >
                <HiForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={expandPlayer}
                className="hidden rounded-full p-2 text-white/50 transition-colors hover:text-white sm:flex"
                aria-label="Expand player"
              >
                <HiChevronUp className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={closePlayer}
                className="rounded-full p-2 text-white/40 transition-colors hover:text-white"
                aria-label="Close player"
              >
                <HiXMark className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 pb-1.5 text-[10px] text-white/30 sm:hidden">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export default MiniPlayer
