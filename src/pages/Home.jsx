import { useEffect, useState } from 'react'
import { HiOutlineExclamationTriangle } from 'react-icons/hi2'
import VideoCard from '../components/VideoCard'
import VideoCardSkeleton from '../components/VideoCardSkeleton'
import { getPopularVideos, isApiKeyConfigured } from '../services/youtubeApi'
import { useLibrary } from '../hooks/useLibrary'

const MOOD_SHORTCUTS = [
  { label: 'Chill', query: 'chill lofi music' },
  { label: 'Workout', query: 'workout pump up music' },
  { label: 'Focus', query: 'focus instrumental music' },
  { label: 'Party', query: 'party hits playlist' },
  { label: 'Throwback', query: '2000s throwback hits' },
  { label: 'Acoustic', query: 'acoustic sessions' },
]

function Home() {
  const [trending, setTrending] = useState([])
  const [loading, setLoading] = useState(() => isApiKeyConfigured())
  const [error, setError] = useState(() => (isApiKeyConfigured() ? null : 'NO_API_KEY'))
  const { history } = useLibrary()

  useEffect(() => {
    if (!isApiKeyConfigured()) return

    let isCurrent = true

    async function fetchTrending() {
      setLoading(true)
      setError(null)
      try {
        const { items } = await getPopularVideos({ maxResults: 12 })
        if (isCurrent) setTrending(items)
      } catch (err) {
        if (isCurrent) {
          setError(
            err?.response?.status === 403
              ? 'YouTube API quota exceeded or key invalid. Please check your API key.'
              : 'Could not load trending music right now.'
          )
        }
      } finally {
        if (isCurrent) setLoading(false)
      }
    }

    fetchTrending()

    return () => {
      isCurrent = false
    }
  }, [])

  const recentlyPlayed = history.slice(0, 6)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <section className="relative overflow-hidden rounded-3xl bg-glow-radial p-6 sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
            Your sound,{' '}
            <span className="text-gradient">perfectly synced.</span>
          </h1>
          <p className="mt-3 text-sm text-white/55 sm:text-base">
            Search the entire YouTube catalog, build playlists, and pick up
            right where you left off — all in one sleek, distraction-free
            player.
          </p>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent-violet/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-20 h-56 w-56 rounded-full bg-accent-cyan/15 blur-3xl" />
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap gap-2">
          {MOOD_SHORTCUTS.map((mood) => (
            <a
              key={mood.label}
              href={`/search?q=${encodeURIComponent(mood.query)}`}
              className="glass rounded-full px-4 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              {mood.label}
            </a>
          ))}
        </div>
      </section>

      {recentlyPlayed.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-bold text-white sm:text-xl">
            Jump back in
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {recentlyPlayed.map((video) => (
              <VideoCard key={video.id} video={video} queue={recentlyPlayed} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 font-display text-lg font-bold text-white sm:text-xl">
          Trending now
        </h2>

        {error === 'NO_API_KEY' && (
          <div className="glass flex items-start gap-3 rounded-2xl p-5 text-sm text-white/70">
            <HiOutlineExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0 text-accent-magenta" />
            <div>
              <p className="font-medium text-white">
                Add your YouTube API key to get started
              </p>
              <p className="mt-1 text-white/50">
                Set <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">VITE_YOUTUBE_API_KEY</code>{' '}
                in your <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env</code> file, then
                restart the dev server.
              </p>
            </div>
          </div>
        )}

        {error && error !== 'NO_API_KEY' && (
          <div className="glass flex items-start gap-3 rounded-2xl p-5 text-sm text-white/70">
            <HiOutlineExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0 text-accent-magenta" />
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && !error && trending.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {trending.map((video) => (
              <VideoCard key={video.id} video={video} queue={trending} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
