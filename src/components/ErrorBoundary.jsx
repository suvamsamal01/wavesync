import { Component } from 'react'
import { HiOutlineExclamationTriangle } from 'react-icons/hi2'

/**
 * Top-level error boundary so a single rendering error doesn't
 * take down the whole app — shows a friendly recovery screen instead.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('WaveSync crashed:', error, info)
  }

  handleReload = () => {
    this.setState({ hasError: false })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-base-950 px-4 text-center">
          <div className="glass flex h-16 w-16 items-center justify-center rounded-full">
            <HiOutlineExclamationTriangle className="h-7 w-7 text-accent-magenta" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-white">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-sm text-sm text-white/45">
            WaveSync hit an unexpected error. Try reloading the page — your
            favorites, history, and playlists are safe.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 rounded-full bg-brand-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-105"
          >
            Reload WaveSync
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
