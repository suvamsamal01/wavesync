import { useContext } from 'react'
import { LibraryContext } from '../context/library-context'

export function useLibrary() {
  const ctx = useContext(LibraryContext)
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider')
  }
  return ctx
}
