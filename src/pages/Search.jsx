import { useEffect, useState, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { HiOutlineExclamationTriangle, HiOutlineMagnifyingGlass } from 'react-icons/hi2'
import SearchBar from '../components/SearchBar'
import VideoCard from '../components/VideoCard'
import VideoCardSkeleton from '../components/VideoCardSkeleton'
import { searchVideos, isApiKeyConfigured } from '../services/youtubeApi'

function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [nextPageToken, setNextPageToken] = useState(null)
  const activeQueryRef = useRef('')

  const runSearch = useCallback(async (q) => {
    activeQueryRef.current = q

    if (!q.trim()) {
      setResults([])
      setError(null)
      setLoading(false)
      return
    }

    if (!isApiKeyConfigured()) {
      setError('NO_API_KEY')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { items, nextPageToken: token } = await searchVideos(q, {
        maxResults: 20,
      })
      if (activeQueryRef.current === q) {
        setResults(items)
        setNextPageToken(token)
      }
    } catch (err) {
      if (activeQueryRef.current === q) {
        setError(
          err?.response?.status === 403
            ? 'YouTube API quota exceeded or key invalid. Please check your API key.'
            : 'Something went wrong while searching. Please try again.'
        )
      }
    } finally {
      if (activeQueryRef.current === q) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    // Defer to a microtask so setState calls inside runSearch never run
    // synchronously within the effect body itself.
    Promise.resolve().then(() => runSearch(query))
  }, [query, runSearch])

  async function handleLoadMore() {
    if (!nextPageToken || loadingMore) return
    setLoadingMore(true)
    try {
      const { items, nextPageToken: token } = await searchVideos(query, {
        maxResults: 20,
        pageToken: nextPageToken,
      })
      setResults((prev) => [...prev, ...items])
      setNextPageToken(token)
    } catch {
      // Silently ignore "load more" failures; user can retry by scrolling/clicking again.
    } finally {
      setLoadingMore(false)
    }
  }

  function handleSubmit(newQuery) {
    setParams({ q: newQuery })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6">
        <SearchBar
          onSubmit={handleSubmit}
          variant="page"
          initialValue={query}
        />
      </div>

      {!query && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="glass mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineMagnifyingGlass className="h-7 w-7 text-white/40" />
          </div>
          <p className="font-display text-lg font-semibold text-white">
            Search for anything
          </p>
          <p className="mt-1 max-w-sm text-sm text-white/45">
            Find songs, artists, albums, or any video from YouTube's entire
            catalog.
          </p>
        </div>
      )}

      {query && error === 'NO_API_KEY' && (
        <div className="glass flex items-start gap-3 rounded-2xl p-5 text-sm text-white/70">
          <HiOutlineExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0 text-accent-magenta" />
          <div>
            <p className="font-medium text-white">
              Add your YouTube API key to search
            </p>
            <p className="mt-1 text-white/50">
              Set <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">VITE_YOUTUBE_API_KEY</code>{' '}
              in your <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env</code> file, then
              restart the dev server.
            </p>
          </div>
        </div>
      )}

      {query && error && error !== 'NO_API_KEY' && (
        <div className="glass flex items-start gap-3 rounded-2xl p-5 text-sm text-white/70">
          <HiOutlineExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0 text-accent-magenta" />
          <p>{error}</p>
        </div>
      )}

      {query && loading && (
        <>
          <p className="mb-4 text-sm text-white/40">Searching for "{query}"…</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 15 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        </>
      )}

      {query && !loading && !error && results.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No results for "{query}"
          </p>
          <p className="mt-1 text-sm text-white/45">
            Try a different search term or check your spelling.
          </p>
        </div>
      )}

      {query && !loading && !error && results.length > 0 && (
        <>
          <p className="mb-4 text-sm text-white/40">
            Results for "{query}"
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {results.map((video) => (
              <VideoCard key={video.id} video={video} queue={results} />
            ))}
          </div>

          {nextPageToken && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="glass rounded-full px-6 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 disabled:opacity-50"
              >
                {loadingMore ? 'Loading…' : 'Load more results'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Search
