import {
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react'
import { useLibrary } from '../hooks/useLibrary'
import { PlayerContext } from './player-context'

export function PlayerProvider({ children }) {
  const { addToHistory } = useLibrary()

  const [queue, setQueue] = useState([])
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(true)
  const [volume, setVolume] = useState(80)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0) // seconds
  const [duration, setDuration] = useState(0) // seconds
  const [isReady, setIsReady] = useState(false)

  const playerRef = useRef(null)
  const historyTrackedRef = useRef(new Set())

  const currentVideo = currentIndex >= 0 ? queue[currentIndex] : null

  const playVideo = useCallback(
    (video, contextQueue) => {
      const list =
        contextQueue && contextQueue.length ? contextQueue : [video]
      const idx = list.findIndex((v) => v.id === video.id)
      setQueue(list)
      setCurrentIndex(idx >= 0 ? idx : 0)
      setIsPlaying(true)
      setIsPlayerOpen(true)
      setIsExpanded(true)
      setProgress(0)
      setIsReady(false)
    },
    []
  )

  const playNext = useCallback(() => {
    setCurrentIndex((idx) => {
      if (queue.length === 0) return idx
      const next = idx + 1 < queue.length ? idx + 1 : 0
      setProgress(0)
      setIsReady(false)
      setIsPlaying(true)
      return next
    })
  }, [queue.length])

  const playPrevious = useCallback(() => {
    setCurrentIndex((idx) => {
      if (queue.length === 0) return idx
      const prev = idx - 1 >= 0 ? idx - 1 : queue.length - 1
      setProgress(0)
      setIsReady(false)
      setIsPlaying(true)
      return prev
    })
  }, [queue.length])

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => !p)
  }, [])

  const closePlayer = useCallback(() => {
    setIsPlaying(false)
    setIsPlayerOpen(false)
    setCurrentIndex(-1)
    setQueue([])
  }, [])

  const minimizePlayer = useCallback(() => setIsExpanded(false), [])
  const expandPlayer = useCallback(() => setIsExpanded(true), [])

  const seekTo = useCallback((seconds) => {
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(seconds, true)
    }
    setProgress(seconds)
  }, [])

  const changeVolume = useCallback((value) => {
    setVolume(value)
    if (value === 0) {
      setMuted(true)
    } else {
      setMuted(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((m) => !m)
  }, [])

  // Track to history once a video has played for a few seconds
  useEffect(() => {
    if (!currentVideo) return
    if (historyTrackedRef.current.has(currentVideo.id)) return

    const timer = setTimeout(() => {
      addToHistory(currentVideo)
      historyTrackedRef.current.add(currentVideo.id)
    }, 4000)

    return () => clearTimeout(timer)
  }, [currentVideo, addToHistory])

  const value = {
    queue,
    setQueue,
    currentIndex,
    currentVideo,
    isPlaying,
    setIsPlaying,
    isPlayerOpen,
    isExpanded,
    volume,
    muted,
    progress,
    duration,
    isReady,
    playerRef,
    setProgress,
    setDuration,
    setIsReady,
    playVideo,
    playNext,
    playPrevious,
    togglePlay,
    closePlayer,
    minimizePlayer,
    expandPlayer,
    seekTo,
    changeVolume,
    toggleMute,
  }

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}
