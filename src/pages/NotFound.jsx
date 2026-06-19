import { Link } from 'react-router-dom'
import { HiOutlineFaceFrown } from 'react-icons/hi2'

function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <HiOutlineFaceFrown className="h-12 w-12 text-white/30" />
      <h1 className="mt-4 font-display text-2xl font-extrabold text-white">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-white/45">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-brand-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-105"
      >
        Back to Home
      </Link>
    </div>
  )
}

export default NotFound
