import { Suspense, lazy, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Player from './components/Player'
import MiniPlayer from './components/MiniPlayer'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

// Code-split each page so the initial bundle stays small.
const Home = lazy(() => import('./pages/Home'))
const Search = lazy(() => import('./pages/Search'))
const Favorites = lazy(() => import('./pages/Favorites'))
const History = lazy(() => import('./pages/History'))
const Playlists = lazy(() => import('./pages/Playlists'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-white/40">
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent-violet" />
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent-magenta [animation-delay:0.15s]" />
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent-cyan [animation-delay:0.3s]" />
      </div>
    </div>
  )
}

function App() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  useKeyboardShortcuts()

  return (
    <div className="flex h-screen overflow-hidden bg-base-950">
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onToggleSidebar={() => setIsMobileSidebarOpen((o) => !o)} />

        <main className="flex-1 overflow-y-auto pb-28">
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/history" element={<History />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/playlists/:id" element={<Playlists />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      <Player />
      <MiniPlayer />
    </div>
  )
}

export default App
