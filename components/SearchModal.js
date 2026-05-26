import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

export default function SearchModal({ open, onClose, chapters }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        open ? onClose() : null
      }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  const results = chapters.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    (c.description || '').toLowerCase().includes(query.toLowerCase()) ||
    (c.tags || []).some(t => t.toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <div
      className="search-overlay fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <svg className="w-5 h-5 text-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search chapters, topics, code..."
            className="flex-1 bg-transparent text-text placeholder-muted text-sm outline-none"
          />
          <button onClick={onClose} className="text-xs text-muted border border-border rounded px-1.5 py-0.5 hover:text-text transition-colors">
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {results.length === 0 && query && (
            <div className="px-4 py-8 text-center text-muted text-sm">No results for "{query}"</div>
          )}
          {(query ? results : chapters).map(chapter => (
            <Link
              key={chapter.slug}
              href={chapter.status === 'published' ? `/chapters/${chapter.slug}` : '#'}
              onClick={onClose}
              className="flex items-start gap-3 px-4 py-3 hover:bg-surface2 transition-colors group"
            >
              <span className="text-xs font-mono font-bold text-faint mt-0.5">
                {String(chapter.number).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-text group-hover:text-accent transition-colors truncate">
                  {chapter.title}
                </div>
                <div className="text-xs text-muted truncate mt-0.5">{chapter.description}</div>
              </div>
              <div className="ml-auto shrink-0">
                {chapter.status === 'published' ? (
                  <span className="text-xs text-success">●</span>
                ) : (
                  <span className="text-xs text-faint">○</span>
                )}
              </div>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-border text-xs text-muted">
          <span><kbd>↑↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>ESC</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
