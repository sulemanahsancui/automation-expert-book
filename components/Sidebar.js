import Link from 'next/link'
import { useRouter } from 'next/router'

export default function Sidebar({ chapters }) {
  const router = useRouter()
  const currentSlug = router.query.slug

  return (
    <aside className="w-72 shrink-0 hidden lg:block">
      <div className="sticky top-20 max-h-[calc(100vh-5rem)] overflow-y-auto pr-2">
        <div className="mb-4 px-3">
          <Link href="/" className="flex items-center gap-2 text-[#8b949e] hover:text-[#58a6ff] transition-colors text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            All Chapters
          </Link>
        </div>

        <div className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider px-3 mb-3">
          Table of Contents
        </div>

        <nav className="space-y-0.5">
          {chapters.map(chapter => {
            const isActive = currentSlug === chapter.slug
            const isAvailable = chapter.status === 'published'

            return (
              <Link
                key={chapter.slug}
                href={isAvailable ? `/chapters/${chapter.slug}` : '#'}
                className={`sidebar-item flex items-start gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'active font-medium'
                    : isAvailable
                    ? 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#161b22]'
                    : 'text-[#484f58] cursor-default'
                }`}
              >
                <span className={`shrink-0 mt-0.5 text-xs font-mono font-bold ${isActive ? 'text-[#58a6ff]' : 'text-[#484f58]'}`}>
                  {String(chapter.number).padStart(2, '0')}
                </span>
                <span className="leading-snug">{chapter.title}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
