import { useRef, useState } from 'react'
import { HiOutlinePlus, HiCheck } from 'react-icons/hi2'
import { useLibrary } from '../hooks/useLibrary'
import { useClickOutside } from '../hooks/useClickOutside'

/**
 * Small floating dropdown for adding a video to one or more playlists,
 * with an inline "create new playlist" affordance.
 */
function AddToPlaylistMenu({ video, onClose }) {
  const { playlists, addToPlaylist, createPlaylist } = useLibrary()
  const [newName, setNewName] = useState('')
  const ref = useRef(null)

  useClickOutside(ref, onClose)

  function handleCreateAndAdd(e) {
    e.preventDefault()
    if (!newName.trim()) return
    const playlist = createPlaylist(newName)
    if (playlist) {
      addToPlaylist(playlist.id, video)
    }
    setNewName('')
    onClose()
  }

  return (
    <div
      ref={ref}
      className="glass-strong absolute right-0 top-full z-30 mt-2 w-56 rounded-xl p-2 shadow-glass animate-fade-in"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-white/35">
        Add to playlist
      </p>

      {playlists.length === 0 && (
        <p className="px-2 py-2 text-xs text-white/40">No playlists yet</p>
      )}

      <ul className="max-h-40 overflow-y-auto">
        {playlists.map((p) => {
          const alreadyAdded = p.videos.some((v) => v.id === video.id)
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  if (!alreadyAdded) addToPlaylist(p.id, video)
                  onClose()
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm text-white/75 transition-colors hover:bg-white/8"
              >
                <span className="truncate">{p.name}</span>
                {alreadyAdded && (
                  <HiCheck className="h-4 w-4 shrink-0 text-accent-cyan" />
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <form onSubmit={handleCreateAndAdd} className="mt-1 flex items-center gap-1 border-t border-white/8 pt-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New playlist"
          className="flex-1 rounded-lg bg-white/5 px-2 py-1.5 text-xs text-white placeholder-white/30 outline-none focus:bg-white/8"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="rounded-lg bg-brand-gradient p-1.5 text-white disabled:opacity-30"
          aria-label="Create playlist"
        >
          <HiOutlinePlus className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  )
}

export default AddToPlaylistMenu
