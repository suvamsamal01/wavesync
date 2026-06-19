import { useNavigate } from 'react-router-dom'
import { HiOutlineBars3, HiOutlineSparkles } from 'react-icons/hi2'
import SearchBar from './SearchBar'

function Navbar({ onToggleSidebar }) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/5 bg-base-950/80 px-4 py-3 backdrop-blur-xl sm:px-6">
      <button
        type="button"
        onClick={onToggleSidebar}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/8 hover:text-white lg:hidden"
        aria-label="Toggle navigation menu"
      >
        <HiOutlineBars3 className="h-5 w-5" />
      </button>

      <div className="hidden items-center gap-2 sm:flex">
        <HiOutlineSparkles className="h-5 w-5 text-accent-cyan" />
      </div>

      <div className="flex-1">
        <SearchBar
          onSubmit={(query) => navigate(`/search?q=${encodeURIComponent(query)}`)}
          variant="navbar"
        />
      </div>
    </header>
  )
}

export default Navbar
