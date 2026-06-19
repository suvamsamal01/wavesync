import { HiOutlineHeart } from 'react-icons/hi2'
import VideoCard from '../components/VideoCard'
import { useLibrary } from '../hooks/useLibrary'

function Favorites() {
  const { favorites } = useLibrary()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
        Favorites
      </h1>
      <p className="mt-1 text-sm text-white/45">
        {favorites.length} {favorites.length === 1 ? 'track' : 'tracks'} saved
      </p>

      {favorites.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <div className="glass mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineHeart className="h-7 w-7 text-white/40" />
          </div>
          <p className="font-display text-lg font-semibold text-white">
            No favorites yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-white/45">
            Tap the heart icon on any track to save it here for quick access.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {favorites.map((video) => (
            <VideoCard key={video.id} video={video} queue={favorites} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Favorites
