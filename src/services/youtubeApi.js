import axios from 'axios'

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY
const BASE_URL = 'https://www.googleapis.com/youtube/v3'

const client = axios.create({
  baseURL: BASE_URL,
  params: {
    key: API_KEY,
  },
})

/**
 * Normalizes a YouTube search result item into a flat shape used across the app.
 */
function normalizeSearchItem(item) {
  const videoId = typeof item.id === 'string' ? item.id : item.id?.videoId
  if (!videoId) return null

  const snippet = item.snippet || {}
  const thumbnails = snippet.thumbnails || {}
  const thumbnail =
    thumbnails.maxres?.url ||
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    ''

  return {
    id: videoId,
    title: snippet.title || 'Untitled',
    channelTitle: snippet.channelTitle || 'Unknown channel',
    publishedAt: snippet.publishedAt || null,
    thumbnail,
    description: snippet.description || '',
  }
}

/**
 * Search YouTube for videos matching a query string.
 * @param {string} query
 * @param {{ maxResults?: number, pageToken?: string }} options
 */
export async function searchVideos(query, options = {}) {
  if (!API_KEY) {
    throw new Error(
      'Missing YouTube API key. Add VITE_YOUTUBE_API_KEY to your .env file.'
    )
  }
  if (!query || !query.trim()) {
    return { items: [], nextPageToken: null }
  }

  const { maxResults = 20, pageToken } = options

  const { data } = await client.get('/search', {
    params: {
      part: 'snippet',
      q: query,
      type: 'video',
      maxResults,
      pageToken: pageToken || undefined,
      safeSearch: 'none',
      videoEmbeddable: 'true',
    },
  })

  const items = (data.items || [])
    .map(normalizeSearchItem)
    .filter(Boolean)

  return {
    items,
    nextPageToken: data.nextPageToken || null,
  }
}

/**
 * Fetch trending/popular videos (used for the Home page).
 * @param {{ maxResults?: number, regionCode?: string, categoryId?: string }} options
 */
export async function getPopularVideos(options = {}) {
  if (!API_KEY) {
    throw new Error(
      'Missing YouTube API key. Add VITE_YOUTUBE_API_KEY to your .env file.'
    )
  }

  const { maxResults = 20, regionCode = 'US', categoryId = '10' } = options

  const { data } = await client.get('/videos', {
    params: {
      part: 'snippet,statistics',
      chart: 'mostPopular',
      maxResults,
      regionCode,
      videoCategoryId: categoryId,
    },
  })

  const items = (data.items || [])
    .map((item) => normalizeSearchItem({ id: item.id, snippet: item.snippet }))
    .filter(Boolean)

  return { items }
}

/**
 * Fetch lightweight search suggestions (titles) for a partial query.
 * Reuses the search endpoint with a small maxResults to keep quota usage low.
 */
export async function getSearchSuggestions(query) {
  if (!API_KEY || !query || !query.trim()) return []

  try {
    const { data } = await client.get('/search', {
      params: {
        part: 'snippet',
        q: query,
        type: 'video',
        maxResults: 6,
      },
    })

    return (data.items || [])
      .map((item) => item.snippet?.title)
      .filter(Boolean)
  } catch {
    return []
  }
}

/**
 * Fetch details for a single video by ID (used to hydrate favorites/history/playlists
 * that may have been saved with partial data).
 */
export async function getVideoDetails(videoId) {
  if (!API_KEY || !videoId) return null

  const { data } = await client.get('/videos', {
    params: {
      part: 'snippet',
      id: videoId,
    },
  })

  const item = data.items?.[0]
  if (!item) return null

  return normalizeSearchItem({ id: item.id, snippet: item.snippet })
}

export function isApiKeyConfigured() {
  return Boolean(API_KEY) && API_KEY !== 'your_api_key'
}
