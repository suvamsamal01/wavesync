import { memo, useState } from 'react'
import { motion } from 'framer-motion'
import { HiPlay, HiHeart, HiOutlineHeart, HiOutlinePlus } from 'react-icons/hi2'
import { useLibrary } from '../hooks/useLibrary'
import { usePlayer } from '../hooks/usePlayer'
import { formatPublishedDate } from '../utils/formatters'
import AddToPlaylistMenu from './AddToPlaylistMenu'

/**
 * Card representing a single video/track. Used across Home, Search,
 * Favorites, History, and Playlist views.
 */
function VideoCard({ video, queue, layout = 'grid' }) {
  const { isFavorite, toggleFavorite } = useLibrary()
  const { playVideo, currentVideo, isPlaying } = usePlayer()
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false)

  const favorited = isFavorite(video.id)
  const isCurrent = currentVideo?.id === video.id

  function handlePlay() {
    playVideo(video, queue)
  }

  if (layout === 'row') {
    return (
      <div
        className={`group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5 ${
          isCurrent ? 'bg-white/5' : ''
        }`}
      >
        <button
          type="button"
          onClick={handlePlay}
          className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-base-800"
          aria-label={`Play ${video.title}`}
        >
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-base-700" />
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <HiPlay className="h-6 w-6 text-white" />
          </span>
          {isCurrent && isPlaying && (
            <span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-accent-cyan shadow-glow" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-medium ${isCurrent ? 'text-accent-cyan' : 'text-white/90'}`}>
            {video.title}
          </p>
          <p className="truncate text-xs text-white/45">{video.channelTitle}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => toggleFavorite(video)}
            className="rounded-full p-2 text-white/50 transition-colors hover:bg-white/8 hover:text-accent-magenta"
            aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            {favorited ? (
              <HiHeart className="h-4 w-4 text-accent-magenta" />
            ) : (
              <HiOutlineHeart className="h-4 w-4" />
            )}
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPlaylistMenu((s) => !s)}
              className="rounded-full p-2 text-white/50 transition-colors hover:bg-white/8 hover:text-white"
              aria-label="Add to playlist"
            >
              <HiOutlinePlus className="h-4 w-4" />
            </button>
            {showPlaylistMenu && (
              <AddToPlaylistMenu
                video={video}
                onClose={() => setShowPlaylistMenu(false)}
              />
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl glass transition-transform hover:-translate-y-1 hover:shadow-glass"
    >
      <button
        type="button"
        onClick={handlePlay}
        className="relative block aspect-video w-full overflow-hidden bg-base-800"
        aria-label={`Play ${video.title}`}
      >
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-base-700 text-white/30">
            No thumbnail
          </div>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/40 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient shadow-glow">
            <HiPlay className="h-6 w-6 text-white" />
          </span>
        </span>
        {isCurrent && (
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold text-accent-cyan">
            {isPlaying ? 'Now Playing' : 'Paused'}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-white/90">
          {video.title}
        </p>
        <p className="truncate text-xs text-white/45">{video.channelTitle}</p>
        {video.publishedAt && (
          <p className="text-[11px] text-white/30">
            {formatPublishedDate(video.publishedAt)}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-1 px-3 pb-3">
        <button
          type="button"
          onClick={() => toggleFavorite(video)}
          className="rounded-full p-2 text-white/50 transition-colors hover:bg-white/8 hover:text-accent-magenta"
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          {favorited ? (
            <HiHeart className="h-4 w-4 text-accent-magenta" />
          ) : (
            <HiOutlineHeart className="h-4 w-4" />
          )}
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPlaylistMenu((s) => !s)}
            className="rounded-full p-2 text-white/50 transition-colors hover:bg-white/8 hover:text-white"
            aria-label="Add to playlist"
          >
            <HiOutlinePlus className="h-4 w-4" />
          </button>
          {showPlaylistMenu && (
            <AddToPlaylistMenu
              video={video}
              onClose={() => setShowPlaylistMenu(false)}
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default memo(VideoCard)
