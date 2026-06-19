/**
 * Thin wrapper around localStorage with JSON serialization and
 * graceful failure (e.g. private browsing, storage quota exceeded).
 */

const PREFIX = 'wavesync:'

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // no-op
  }
}

export const STORAGE_KEYS = {
  FAVORITES: 'favorites',
  HISTORY: 'history',
  PLAYLISTS: 'playlists',
}
