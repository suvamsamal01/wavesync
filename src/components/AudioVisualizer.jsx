import { useMemo } from 'react'

/**
 * Animated equalizer bars. Purely decorative (CSS-driven), reflects
 * playback state via the `isPlaying` prop — bars freeze when paused.
 */
function AudioVisualizer({ isPlaying = false, size = 'md', className = '' }) {
  const bars = useMemo(
    () => [
      { delay: '0s', duration: '0.8s' },
      { delay: '0.15s', duration: '1.1s' },
      { delay: '0.3s', duration: '0.7s' },
      { delay: '0.1s', duration: '0.95s' },
      { delay: '0.25s', duration: '1.2s' },
    ],
    []
  )

  const sizeMap = {
    sm: { width: 2, height: 12, gap: 2 },
    md: { width: 3, height: 18, gap: 3 },
    lg: { width: 4, height: 28, gap: 4 },
  }

  const { width, height, gap } = sizeMap[size] || sizeMap.md

  return (
    <div
      className={`flex items-end ${className}`}
      style={{ gap, height }}
      aria-hidden="true"
    >
      {bars.map((bar, i) => (
        <span
          key={i}
          className="rounded-full bg-gradient-to-t from-accent-violet via-accent-magenta to-accent-cyan"
          style={{
            width,
            height: '100%',
            transformOrigin: 'bottom',
            animation: isPlaying
              ? `eqBar ${bar.duration} ease-in-out ${bar.delay} infinite`
              : 'none',
            transform: isPlaying ? undefined : 'scaleY(0.25)',
            transition: 'transform 0.3s ease',
          }}
        />
      ))}
    </div>
  )
}

export default AudioVisualizer
