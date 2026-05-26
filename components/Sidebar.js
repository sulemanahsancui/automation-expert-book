import Link from 'next/link'
import { useRouter } from 'next/router'
import { useProgress } from '../context/ProgressContext'

export default function Sidebar({ chapters, mobile = false, onClose }) {
  const router = useRouter()
  const currentSlug = router.query.slug
  const { isDone } = useProgress()
  const published = chapters.filter(c => c.status === 'published').length

  return (
    <div className={mobile ? 'p-4' : 'sticky top-20 max-h-[calc(100vh-5rem)] overflow-y-auto pr-2'}>
      {mobile && (
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
          <span className="font-semibold text-text text-sm">Table of Contents</span>
          <button onClick={onClose} className="text-muted hover:text-text transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {!mobile && (
        <div className="mb-4 px-3">
          <Link href="/" className="flex items-center gap-2 text-muted hover:text-accent transition-colors text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            All Chapters
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between px-3 mb-3">
        <span className="text-xs font-semibold text-muted uppercase tracking-wider">Chapters</span>
        <span className="text-xs text-muted">{published}/{chapters.length}</span>
      </div>

      <nav className="space-y-0.5">
        {chapters.map(chapter => {
          const isActive = currentSlug === chapter.slug
          const isAvailable = chapter.status === 'published'
          const done = isDone(chapter.slug)

          return (
            <Link
              key={chapter.slug}
              href={isAvailable ? `/chapters/${chapter.slug}` : '#'}
              onClick={mobile ? onClose : undefined}
              className={`sidebar-item flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? 'active font-medium'
                  : isAvailable
                  ? 'text-muted hover:text-text hover:bg-surface2'
                  : 'text-faint cursor-default'
              }`}
            >
              <span className={`shrink-0 text-xs font-mono font-bold ${isActive ? 'text-accent' : 'text-faint'}`}>
                {String(chapter.number).padStart(2, '0')}
              </span>
              <span className="leading-snug flex-1">{chapter.title}</span>
              {done && (
                <svg className="w-3.5 h-3.5 text-success shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
