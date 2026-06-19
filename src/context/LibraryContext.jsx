import { useState, useCallback, useEffect } from 'react'
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage'
import { LibraryContext } from './library-context'

const MAX_HISTORY = 100

export function LibraryProvider({ children }) {
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.FAVORITES, [])
  )
  const [history, setHistory] = useState(() =>
    readStorage(STORAGE_KEYS.HISTORY, [])
  )
  const [playlists, setPlaylists] = useState(() =>
    readStorage(STORAGE_KEYS.PLAYLISTS, [])
  )

  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favorites)
  }, [favorites])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.HISTORY, history)
  }, [history])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PLAYLISTS, playlists)
  }, [playlists])

  const isFavorite = useCallback(
    (videoId) => favorites.some((v) => v.id === videoId),
    [favorites]
  )

  const toggleFavorite = useCallback((video) => {
    setFavorites((prev) => {
      const exists = prev.some((v) => v.id === video.id)
      if (exists) {
        return prev.filter((v) => v.id !== video.id)
      }
      return [{ ...video, addedAt: Date.now() }, ...prev]
    })
  }, [])

  const removeFavorite = useCallback((videoId) => {
    setFavorites((prev) => prev.filter((v) => v.id !== videoId))
  }, [])

  const addToHistory = useCallback((video) => {
    setHistory((prev) => {
      const filtered = prev.filter((v) => v.id !== video.id)
      const next = [{ ...video, playedAt: Date.now() }, ...filtered]
      return next.slice(0, MAX_HISTORY)
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  const removeFromHistory = useCallback((videoId) => {
    setHistory((prev) => prev.filter((v) => v.id !== videoId))
  }, [])

  const createPlaylist = useCallback((name) => {
    const trimmed = name.trim()
    if (!trimmed) return null
    const newPlaylist = {
      id: `pl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: trimmed,
      videos: [],
      createdAt: Date.now(),
    }
    setPlaylists((prev) => [newPlaylist, ...prev])
    return newPlaylist
  }, [])

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId))
  }, [])

  const renamePlaylist = useCallback((playlistId, name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setPlaylists((prev) =>
      prev.map((p) => (p.id === playlistId ? { ...p, name: trimmed } : p))
    )
  }, [])

  const addToPlaylist = useCallback((playlistId, video) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId) return p
        if (p.videos.some((v) => v.id === video.id)) return p
        return { ...p, videos: [...p.videos, video] }
      })
    )
  }, [])

  const removeFromPlaylist = useCallback((playlistId, videoId) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId
          ? { ...p, videos: p.videos.filter((v) => v.id !== videoId) }
          : p
      )
    )
  }, [])

  const value = {
    favorites,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
    playlists,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addToPlaylist,
    removeFromPlaylist,
  }

  return (
    <LibraryContext.Provider value={value}>
      {children}
    </LibraryContext.Provider>
  )
}
