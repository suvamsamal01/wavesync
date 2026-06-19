import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { HiOutlineMagnifyingGlass, HiXMark } from 'react-icons/hi2'
import { useDebounce } from '../hooks/useDebounce'
import { useClickOutside } from '../hooks/useClickOutside'
import { getSearchSuggestions } from '../services/youtubeApi'

/**
 * SearchBar with live "search as you type" suggestions backed by the YouTube API.
 * variant="navbar" renders a compact pill suitable for the top bar.
 * variant="page" renders a larger hero-style input for the Search page.
 */
function SearchBar({ onSubmit, variant = 'navbar', initialValue = '' }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [value, setValue] = useState(initialValue || params.get('q') || '')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debouncedValue = useDebounce(value, 300)
  const containerRef = useRef(null)
  const requestIdRef = useRef(0)

  useClickOutside(containerRef, () => setShowSuggestions(false))

  useEffect(() => {
    let isCurrent = true
    const id = ++requestIdRef.current

    async function fetchSuggestions() {
      if (!debouncedValue.trim() || debouncedValue.trim().length < 2) {
        setSuggestions([])
        return
      }
      const results = await getSearchSuggestions(debouncedValue.trim())
      if (isCurrent && requestIdRef.current === id) {
        setSuggestions(results)
      }
    }

    fetchSuggestions()
    return () => {
      isCurrent = false
    }
  }, [debouncedValue])

  const handleSubmit = useCallback(
    (e, overrideValue) => {
      e?.preventDefault()
      const query = (overrideValue ?? value).trim()
      if (!query) return
      setShowSuggestions(false)
      setActiveIndex(-1)
      if (onSubmit) {
        onSubmit(query)
      } else {
        navigate(`/search?q=${encodeURIComponent(query)}`)
      }
    },
    [value, onSubmit, navigate]
  )

  function handleKeyDown(e) {
    if (!showSuggestions || suggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      const chosen = suggestions[activeIndex]
      setValue(chosen)
      handleSubmit(null, chosen)
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  const isNavbar = variant === 'navbar'

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form onSubmit={handleSubmit} className="relative">
        <HiOutlineMagnifyingGlass
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-white/40 ${
            isNavbar ? 'h-4 w-4' : 'h-5 w-5'
          }`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setShowSuggestions(true)
            setActiveIndex(-1)
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search songs, artists, albums..."
          aria-label="Search YouTube"
          className={`glass w-full rounded-full text-white placeholder-white/35 outline-none transition-shadow focus:shadow-glow ${
            isNavbar ? 'py-2.5 pl-11 pr-10 text-sm' : 'py-4 pl-12 pr-12 text-base'
          }`}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue('')
              setSuggestions([])
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:text-white"
            aria-label="Clear search"
          >
            <HiXMark className="h-4 w-4" />
          </button>
        )}
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="glass-strong absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl py-2 shadow-glass animate-fade-in">
          {suggestions.map((s, i) => (
            <li key={`${s}-${i}`}>
              <button
                type="button"
                onClick={() => {
                  setValue(s)
                  handleSubmit(null, s)
                }}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                  activeIndex === i
                    ? 'bg-white/8 text-white'
                    : 'text-white/70 hover:bg-white/5'
                }`}
              >
                <HiOutlineMagnifyingGlass className="h-4 w-4 shrink-0 text-white/30" />
                <span className="truncate">{s}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default SearchBar
