import { NavLink } from 'react-router-dom'
import {
  HiOutlineHome,
  HiHome,
  HiOutlineMagnifyingGlass,
  HiMagnifyingGlass,
  HiOutlineHeart,
  HiHeart,
  HiOutlineClock,
  HiClock,
  HiOutlineQueueList,
  HiQueueList,
} from 'react-icons/hi2'
import AudioVisualizer from './AudioVisualizer'
import { usePlayer } from '../hooks/usePlayer'

const NAV_ITEMS = [
  { to: '/', label: 'Home', Icon: HiOutlineHome, ActiveIcon: HiHome },
  { to: '/search', label: 'Search', Icon: HiOutlineMagnifyingGlass, ActiveIcon: HiMagnifyingGlass },
  { to: '/favorites', label: 'Favorites', Icon: HiOutlineHeart, ActiveIcon: HiHeart },
  { to: '/history', label: 'History', Icon: HiOutlineClock, ActiveIcon: HiClock },
  { to: '/playlists', label: 'Playlists', Icon: HiOutlineQueueList, ActiveIcon: HiQueueList },
]

function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { isPlaying } = usePlayer()

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 shrink-0 transform border-r border-white/5 bg-base-950/95 px-4 pt-6 pb-4 transition-transform duration-300 lg:static lg:z-0 lg:translate-x-0 lg:bg-base-950/60 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient shadow-glow">
            <AudioVisualizer isPlaying={isPlaying} size="sm" />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            WaveSync
          </span>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, Icon, ActiveIcon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/8 text-white'
                    : 'text-white/55 hover:bg-white/5 hover:text-white/90'
                }`
              }
            >
              {({ isActive }) =>
                isActive ? (
                  <>
                    <ActiveIcon className="h-5 w-5 text-accent-violet" />
                    <span>{label}</span>
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-gradient" />
                  </>
                ) : (
                  <>
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                  </>
                )
              }
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto" />

        <div className="glass mt-8 rounded-2xl p-4">
          <p className="font-display text-sm font-semibold text-white">
            Powered by YouTube
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white/45">
            Search and stream from YouTube's full catalog, organized your way.
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
