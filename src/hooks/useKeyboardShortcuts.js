import { useEffect } from 'react'
import { usePlayer } from './usePlayer'

/**
 * Global keyboard shortcuts:
 *  - Space: play/pause
 *  - ArrowLeft: previous track
 *  - ArrowRight: next track
 *
 * Shortcuts are ignored while typing in an input, textarea, or
 * any contenteditable element so they don't interfere with search.
 */
export function useKeyboardShortcuts() {
  const { togglePlay, playNext, playPrevious, currentVideo } = usePlayer()

  useEffect(() => {
    function handleKeyDown(e) {
      const target = e.target
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable

      if (isTyping) return
      if (!currentVideo) return

      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault()
        playPrevious()
      } else if (e.code === 'ArrowRight') {
        e.preventDefault()
        playNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlay, playNext, playPrevious, currentVideo])
}
