import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  HiOutlineQueueList,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePencil,
  HiArrowLeft,
  HiPlay,
} from 'react-icons/hi2'
import { useLibrary } from '../hooks/useLibrary'
import { usePlayer } from '../hooks/usePlayer'
import VideoCard from '../components/VideoCard'

function CreatePlaylistModal({ onClose }) {
  const { createPlaylist } = useLibrary()
  const navigate = useNavigate()
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    const playlist = createPlaylist(name)
    onClose()
    if (playlist) navigate(`/playlists/${playlist.id}`)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-strong w-full max-w-sm rounded-2xl p-6 shadow-glass animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-lg font-bold text-white">
          Create playlist
        </h2>
        <form onSubmit={handleSubmit} className="mt-4">
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My playlist name"
            className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:bg-white/8 focus:shadow-glow"
          />
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/8"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="rounded-full bg-brand-gradient px-5 py-2 text-sm font-semibold text-white shadow-glow disabled:opacity-40"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PlaylistListView() {
  const { playlists, deletePlaylist } = useLibrary()
  const [showCreate, setShowCreate] = useState(false)
  const [confirmingId, setConfirmingId] = useState(null)

  function handleDeleteClick(id) {
    if (confirmingId === id) {
      deletePlaylist(id)
      setConfirmingId(null)
    } else {
      setConfirmingId(id)
      setTimeout(() => setConfirmingId(null), 4000)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Playlists
          </h1>
          <p className="mt-1 text-sm text-white/45">
            {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-105"
        >
          <HiOutlinePlus className="h-4 w-4" />
          New playlist
        </button>
      </div>

      {playlists.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <div className="glass mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineQueueList className="h-7 w-7 text-white/40" />
          </div>
          <p className="font-display text-lg font-semibold text-white">
            No playlists yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-white/45">
            Create a playlist to start organizing your favorite tracks.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl glass transition-transform hover:-translate-y-1"
            >
              <Link
                to={`/playlists/${playlist.id}`}
                className="relative flex aspect-video items-center justify-center bg-base-800"
              >
                {playlist.videos.length > 0 ? (
                  <div className="grid h-full w-full grid-cols-2 gap-px">
                    {playlist.videos.slice(0, 4).map((v) => (
                      <img
                        key={v.id}
                        src={v.thumbnail}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <HiOutlineQueueList className="h-8 w-8 text-white/20" />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient">
                    <HiPlay className="h-5 w-5 text-white" />
                  </span>
                </span>
              </Link>

              <div className="flex flex-1 items-center justify-between gap-2 p-3">
                <Link to={`/playlists/${playlist.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white/90">
                    {playlist.name}
                  </p>
                  <p className="text-xs text-white/40">
                    {playlist.videos.length}{' '}
                    {playlist.videos.length === 1 ? 'track' : 'tracks'}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(playlist.id)}
                  className={`shrink-0 rounded-full p-2 transition-colors ${
                    confirmingId === playlist.id
                      ? 'bg-accent-magenta/20 text-accent-magenta'
                      : 'text-white/40 hover:bg-white/8 hover:text-white'
                  }`}
                  aria-label="Delete playlist"
                >
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreatePlaylistModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}

function PlaylistDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { playlists, renamePlaylist, deletePlaylist, removeFromPlaylist } =
    useLibrary()
  const { playVideo } = usePlayer()
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState('')

  const playlist = playlists.find((p) => p.id === id)

  if (!playlist) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="font-display text-lg font-semibold text-white">
          Playlist not found
        </p>
        <Link
          to="/playlists"
          className="mt-4 inline-flex items-center gap-2 text-sm text-accent-cyan hover:underline"
        >
          <HiArrowLeft className="h-4 w-4" />
          Back to playlists
        </Link>
      </div>
    )
  }

  function startRename() {
    setRenameValue(playlist.name)
    setIsRenaming(true)
  }

  function submitRename(e) {
    e.preventDefault()
    if (renameValue.trim()) {
      renamePlaylist(playlist.id, renameValue)
    }
    setIsRenaming(false)
  }

  function handleDelete() {
    deletePlaylist(playlist.id)
    navigate('/playlists')
  }

  function handlePlayAll() {
    if (playlist.videos.length > 0) {
      playVideo(playlist.videos[0], playlist.videos)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <Link
        to="/playlists"
        className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white"
      >
        <HiArrowLeft className="h-4 w-4" />
        All playlists
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          {isRenaming ? (
            <form onSubmit={submitRename} className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={submitRename}
                className="rounded-lg bg-white/5 px-3 py-1.5 font-display text-xl font-bold text-white outline-none focus:bg-white/8"
              />
            </form>
          ) : (
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              {playlist.name}
            </h1>
          )}
          <p className="mt-1 text-sm text-white/45">
            {playlist.videos.length}{' '}
            {playlist.videos.length === 1 ? 'track' : 'tracks'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {playlist.videos.length > 0 && (
            <button
              type="button"
              onClick={handlePlayAll}
              className="flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-105"
            >
              <HiPlay className="h-4 w-4" />
              Play all
            </button>
          )}
          <button
            type="button"
            onClick={startRename}
            className="glass rounded-full p-2.5 text-white/60 transition-colors hover:text-white"
            aria-label="Rename playlist"
          >
            <HiOutlinePencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="glass rounded-full p-2.5 text-white/60 transition-colors hover:text-accent-magenta"
            aria-label="Delete playlist"
          >
            <HiOutlineTrash className="h-4 w-4" />
          </button>
        </div>
      </div>

      {playlist.videos.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <div className="glass mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineQueueList className="h-7 w-7 text-white/40" />
          </div>
          <p className="font-display text-lg font-semibold text-white">
            This playlist is empty
          </p>
          <p className="mt-1 max-w-sm text-sm text-white/45">
            Search for tracks and use the "Add to playlist" button to add
            them here.
          </p>
          <Link
            to="/search"
            className="mt-4 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
          >
            Find music
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-1">
          {playlist.videos.map((video) => (
            <div key={video.id} className="flex items-center gap-1">
              <div className="flex-1">
                <VideoCard video={video} queue={playlist.videos} layout="row" />
              </div>
              <button
                type="button"
                onClick={() => removeFromPlaylist(playlist.id, video.id)}
                className="shrink-0 rounded-full p-2 text-white/35 transition-colors hover:bg-white/8 hover:text-accent-magenta"
                aria-label="Remove from playlist"
              >
                <HiOutlineTrash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Playlists() {
  const { id } = useParams()
  return id ? <PlaylistDetailView /> : <PlaylistListView />
}

export default Playlists
