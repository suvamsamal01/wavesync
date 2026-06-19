import { useEffect, useRef, useCallback } from 'react'
import { usePlayer } from './usePlayer'

let apiLoadPromise = null

/**
 * Loads the YouTube IFrame Player API script exactly once, even if
 * multiple components request it concurrently.
 */
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT)
  }

  if (apiLoadPromise) return apiLoadPromise

  apiLoadPromise = new Promise((resolve) => {
    const existingScript = document.getElementById('youtube-iframe-api')

    window.onYouTubeIframeAPIReady = () => {
      resolve(window.YT)
    }

    if (!existingScript) {
      const script = document.createElement('script')
      script.id = 'youtube-iframe-api'
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      document.body.appendChild(script)
    }
  })

  return apiLoadPromise
}

/**
 * Creates and manages a YouTube IFrame player bound to a DOM node,
 * wiring its events into the global PlayerContext state.
 */
export function useYouTubePlayer(containerId) {
  const {
    currentVideo,
    isPlaying,
    setIsPlaying,
    volume,
    muted,
    playerRef,
    setProgress,
    setDuration,
    setIsReady,
    playNext,
  } = usePlayer()

  const internalPlayerRef = useRef(null)
  const progressIntervalRef = useRef(null)
  const isMountedRef = useRef(true)

  // Guards against a second YT.Player being created for the same
  // containerId (e.g. React StrictMode double-invoking effects, or
  // a parent re-render that doesn't actually change containerId but
  // still re-runs this effect). Without this, two players can race
  // to set internalPlayerRef.current, and a destroyed instance's
  // stale events can clobber the live one.
  const hasInitializedRef = useRef(false)

  // True only once the player has actually cued/started a video at
  // least once. onReady only means the player *shell* exists — the
  // YouTube IFrame API can still return undefined from
  // getCurrentTime()/getDuration() for a short window after that,
  // until a real onStateChange fires. Polling waits for this flag
  // instead of relying on onReady alone.
  const isVideoCuedRef = useRef(false)

  // Keep the latest setters/playNext in refs so the init effect can
  // stay mounted-once (dependent only on containerId) without going
  // stale, and so the polling effect doesn't need setProgress/
  // setDuration in its dependency array (those can be re-created on
  // every render by the context provider, which would otherwise
  // tear down and restart the interval constantly).
  const setProgressRef = useRef(setProgress)
  const setDurationRef = useRef(setDuration)
  const playNextRef = useRef(playNext)
  const setIsPlayingRef = useRef(setIsPlaying)
  const setIsReadyRef = useRef(setIsReady)

  useEffect(() => {
    setProgressRef.current = setProgress
    setDurationRef.current = setDuration
    playNextRef.current = playNext
    setIsPlayingRef.current = setIsPlaying
    setIsReadyRef.current = setIsReady
  }, [setProgress, setDuration, playNext, setIsPlaying, setIsReady])

  // Initialize the player once when the container is available.
  useEffect(() => {
    isMountedRef.current = true

    if (hasInitializedRef.current) {
      return undefined
    }
    hasInitializedRef.current = true

    let player = null
    let cancelled = false

    async function init() {
      const YT = await loadYouTubeApi()
      if (!isMountedRef.current || cancelled) return

      player = new YT.Player(containerId, {
        height: '100%',
        width: '100%',
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return

            internalPlayerRef.current = event.target
            playerRef.current = event.target

            setIsReadyRef.current(true)

            try {
              event.target.setVolume(muted ? 0 : volume)
            } catch {
              // ignore - player may not support setVolume in this state
            }
          },
          onStateChange: (event) => {
            if (cancelled) return

            // Any real state change means the player now has a cued
            // video and getCurrentTime()/getDuration() are safe to
            // call. This is the actual readiness signal the polling
            // loop needs - onReady alone is not enough.
            isVideoCuedRef.current = true

            const YT_STATE = window.YT.PlayerState

            if (event.data === YT_STATE.PLAYING) {
              setIsPlayingRef.current(true)

              try {
                const dur =
                  typeof event.target.getDuration === 'function'
                    ? event.target.getDuration()
                    : 0
                setDurationRef.current(dur || 0)
              } catch {
                setDurationRef.current(0)
              }
            } else if (event.data === YT_STATE.PAUSED) {
              setIsPlayingRef.current(false)
            } else if (event.data === YT_STATE.ENDED) {
              playNextRef.current()
            }
          },
          onError: () => {
            if (cancelled) return
            // Skip to next track on playback error (e.g. embedding disabled)
            playNextRef.current()
          },
        },
      })
    }

    init()

    return () => {
      isMountedRef.current = false
      cancelled = true
      hasInitializedRef.current = false
      isVideoCuedRef.current = false

      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }

      if (player && typeof player.destroy === 'function') {
        try {
          player.destroy()
        } catch {
          // ignore - iframe may already be gone
        }
      }

      internalPlayerRef.current = null
      playerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId])

  // Load new video when currentVideo changes
  useEffect(() => {
    const player = internalPlayerRef.current
    if (!player || !currentVideo) return
    if (typeof player.loadVideoById === 'function') {
      // A new video is loading, so the previous duration/cued state
      // no longer applies. Reset progress immediately and let the
      // next onStateChange re-arm polling with fresh values, instead
      // of leaving stale numbers on screen.
      isVideoCuedRef.current = false
      setProgressRef.current(0)
      setDurationRef.current(0)
      player.loadVideoById(currentVideo.id)
    }
  }, [currentVideo])

  // Sync play/pause state
  useEffect(() => {
    const player = internalPlayerRef.current
    if (!player || typeof player.getPlayerState !== 'function') return

    try {
      if (isPlaying) {
        player.playVideo()
      } else {
        player.pauseVideo()
      }
    } catch {
      // Player may not be fully ready yet; ignore.
    }
  }, [isPlaying])

  // Sync volume/mute state
  useEffect(() => {
    const player = internalPlayerRef.current
    if (!player || typeof player.setVolume !== 'function') return
    try {
      player.setVolume(muted ? 0 : volume)
    } catch {
      // ignore
    }
  }, [volume, muted])

  // Poll progress while a video is cued. This effect intentionally
  // has an empty dependency array - it starts exactly once per mount
  // and reads everything it needs through refs. Previously this
  // effect depended on [setProgress, setDuration], which are easy
  // for a context provider to re-create on every render; that caused
  // the interval to be torn down and restarted continuously, which
  // is the main reason getCurrentTime()/getDuration() looked like
  // they were permanently undefined - the interval rarely survived
  // long enough to read a settled value.
  useEffect(() => {
    progressIntervalRef.current = setInterval(() => {
      const player = internalPlayerRef.current
      if (
        !player ||
        typeof player.getCurrentTime !== 'function' ||
        typeof player.getDuration !== 'function' ||
        typeof player.getPlayerState !== 'function'
      ) {
        return
      }

      // Don't trust getPlayerState() alone to decide whether the
      // player is ready. The IFrame API can report a "valid" state
      // before a video is actually cued, in which case
      // getCurrentTime()/getDuration() return undefined rather than
      // throwing. isVideoCuedRef is only set true inside
      // onStateChange, which is the first point both calls are safe.
      if (!isVideoCuedRef.current) {
        return
      }

      const YT_STATE = window.YT && window.YT.PlayerState
      if (!YT_STATE) return

      const state = player.getPlayerState()
      if (state === YT_STATE.UNSTARTED || state === -1) {
        return
      }

      try {
        const time = player.getCurrentTime()
        const dur = player.getDuration()

        // getCurrentTime/getDuration can still legitimately return
        // undefined or NaN for a single tick during a seek or video
        // swap. Coerce defensively instead of letting undefined leak
        // into the UI.
        const safeTime = typeof time === 'number' && !Number.isNaN(time) ? time : 0
        const safeDuration = typeof dur === 'number' && !Number.isNaN(dur) ? dur : 0

        setProgressRef.current(safeTime)
        setDurationRef.current(safeDuration)
      } catch {
        // ignore - transient player state during teardown/seek
      }
    }, 500)

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
    }
  }, [])

  const seek = useCallback((seconds) => {
    const player = internalPlayerRef.current
    if (player && typeof player.seekTo === 'function') {
      try {
        player.seekTo(seconds, true)
        // Reflect the seek immediately rather than waiting up to
        // 500ms for the next poll tick, so the seek bar doesn't
        // visually snap back before catching up.
        setProgressRef.current(seconds)
      } catch {
        // ignore
      }
    }
  }, [])

  return { seek }
}