# WaveSync 🎧

A modern, YouTube Music–inspired streaming web app. Search the entire YouTube catalog, play tracks in a sleek glassmorphism player, and organize everything into favorites, history, and playlists — all running entirely in your browser with no backend required.

![WaveSync](public/og-image.svg)

## ✨ Features

- **YouTube Search** — Real-time search across songs, artists, albums, and videos via the YouTube Data API v3, with thumbnail, title, channel, and published date for every result.
- **Embedded Player** — Full-screen "Now Playing" view with play/pause, next/previous, draggable seek bar, volume slider, mute, and native fullscreen support.
- **Mini Player** — A floating, glassmorphism mini player docks at the bottom of the screen when you minimize the full player, so playback never stops.
- **Sidebar Navigation** — Home, Search, Favorites, History, and Playlists, with an animated active-route indicator and a mobile-friendly slide-out drawer.
- **Favorites** — One-tap heart icon to save any track, persisted to `localStorage`.
- **History** — Automatically logs tracks played for 4+ seconds, with a one-click "clear history" (with confirmation).
- **Playlists** — Create, rename, and delete playlists; add or remove tracks from any video card; "Play all" starts a playlist as a queue.
- **Search Suggestions** — Debounced, live YouTube-powered suggestions appear as you type.
- **Audio Visualizer** — An animated, gradient equalizer that reacts to playback state, used as a brand motif throughout the UI.
- **Keyboard Shortcuts** — `Space` to play/pause, `←` for previous, `→` for next (ignored while typing in inputs).
- **Responsive, dark-mode-only UI** — Glassmorphism cards, a signature violet → magenta → cyan gradient, and smooth Framer Motion transitions, tuned for both mobile and desktop.
- **Performance** — Route-based code splitting via `React.lazy`, manual vendor chunking, lazy-loaded thumbnails, and skeleton loaders for every async view.
- **Robust error handling** — Friendly messages for missing/invalid API keys, quota errors, empty states, and a top-level error boundary that survives unexpected crashes.

## 🛠 Tech Stack

| Layer        | Choice                                  |
|--------------|------------------------------------------|
| Framework    | React 19 + Vite                          |
| Styling      | Tailwind CSS 3 (custom glassmorphism design tokens) |
| Animation    | Framer Motion                            |
| Routing      | React Router 7                           |
| Icons        | React Icons (Heroicons set)              |
| HTTP         | Axios                                    |
| Data source  | YouTube Data API v3 + YouTube IFrame Player API |
| Persistence  | Browser `localStorage` (no backend/database) |

## 📂 Project Structure

```
src/
├── components/
│   ├── Navbar.jsx              # Top bar with mobile menu toggle + search
│   ├── Sidebar.jsx              # Primary navigation (desktop + mobile drawer)
│   ├── SearchBar.jsx            # Debounced search input with live suggestions
│   ├── VideoCard.jsx            # Grid/row video card with favorite + playlist actions
│   ├── VideoCardSkeleton.jsx    # Loading skeleton matching VideoCard layout
│   ├── Player.jsx               # Full-screen "Now Playing" player (hosts the YT iframe)
│   ├── MiniPlayer.jsx           # Floating bottom mini player
│   ├── AudioVisualizer.jsx      # Animated equalizer bars
│   ├── AddToPlaylistMenu.jsx    # Dropdown for adding a track to playlists
│   └── ErrorBoundary.jsx        # Top-level crash guard
│
├── pages/
│   ├── Home.jsx                 # Trending music + "jump back in" + mood shortcuts
│   ├── Search.jsx                # Search results with pagination ("load more")
│   ├── Favorites.jsx
│   ├── History.jsx
│   ├── Playlists.jsx             # List view + detail view (by :id route)
│   └── NotFound.jsx
│
├── hooks/
│   ├── useDebounce.js
│   ├── useClickOutside.js
│   ├── useKeyboardShortcuts.js
│   ├── useYouTubePlayer.js       # Wraps the YouTube IFrame Player API
│   ├── useLibrary.js             # Access favorites/history/playlists context
│   └── usePlayer.js              # Access global playback context
│
├── services/
│   └── youtubeApi.js             # Axios client + search/trending/suggestions helpers
│
├── context/
│   ├── LibraryContext.jsx        # Favorites/History/Playlists provider (+ localStorage sync)
│   ├── PlayerContext.jsx         # Global playback state provider
│   ├── library-context.js        # Context object (kept separate for fast-refresh)
│   └── player-context.js
│
├── utils/
│   ├── storage.js                 # Safe localStorage read/write wrapper
│   └── formatters.js              # Time, date, and timestamp formatting helpers
│
├── App.jsx                        # Layout + lazy-loaded routes
└── main.jsx                       # Providers + Router + ErrorBoundary root
```

## 🚀 Getting Started

### 1. Clone & install

```bash
git clone <your-repo-url> wavesync
cd wavesync
npm install
```

### 2. Get a YouTube Data API v3 key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create (or select) a project.
3. Enable **YouTube Data API v3** under "APIs & Services" → "Library".
4. Create an API key under "APIs & Services" → "Credentials".
5. (Recommended) Restrict the key to the YouTube Data API v3 and to your domain(s).

### 3. Configure environment variables

Copy the example file and add your key:

```bash
cp .env.example .env
```

```env
VITE_YOUTUBE_API_KEY=your_api_key
```

> The app runs without a key, but Home and Search will show a friendly "add your API key" message instead of results until one is provided.

### 4. Run the dev server

```bash
npm run dev
```

Visit `http://localhost:5173`.

### 5. Build for production

```bash
npm run build
npm run preview   # optional local preview of the production build
```

## ⌨️ Keyboard Shortcuts

| Key           | Action          |
|---------------|-----------------|
| `Space`       | Play / Pause    |
| `←` (Left)    | Previous track  |
| `→` (Right)   | Next track      |

Shortcuts are automatically disabled while typing in any text field.

## 🗄 Data Persistence

WaveSync stores all user data client-side in `localStorage` under the `wavesync:` key prefix — no account, server, or database needed:

- `wavesync:favorites` — array of saved tracks
- `wavesync:history` — array of recently played tracks (capped at 100, most recent first)
- `wavesync:playlists` — array of `{ id, name, videos, createdAt }`

Clearing your browser storage will reset all saved data.

## 🌐 Deploying to Netlify

This project is Netlify-ready out of the box via `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Steps

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In Netlify, click **Add new site → Import an existing project** and select the repo.
3. Build command and publish directory are auto-detected from `netlify.toml`.
4. Under **Site settings → Environment variables**, add:
   - `VITE_YOUTUBE_API_KEY` = `your_api_key`
5. Deploy. The SPA redirect rule ensures client-side routes (e.g. `/playlists/abc123`) work on refresh and direct navigation.

## 🔍 SEO

`index.html` includes a full set of metadata: title, description, keywords, canonical URL, Open Graph tags, and Twitter Card tags, plus a custom SVG favicon and social preview image — update the placeholder URLs (`https://wavesync.app/`) to your real deployed domain before going live.

## ⚠️ YouTube API Quota

The YouTube Data API v3 free tier has a daily quota (10,000 units by default). A single search request costs 100 units, so roughly 100 searches/day are available per key. If you hit quota limits, WaveSync will show a clear in-app message rather than failing silently — you can request a quota increase or rotate keys in the Google Cloud Console.

## 📄 License

MIT — use this freely for personal or commercial projects.
