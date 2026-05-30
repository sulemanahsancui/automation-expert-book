import Link from 'next/link'
import { useProgress } from '../context/ProgressContext'

const tagColors = {
  'Network':      'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Browser':      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Behavioral':   'bg-green-500/10 text-green-400 border-green-500/20',
  'LLM':          'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Architecture': 'bg-red-500/10 text-red-400 border-red-500/20',
}

export default function ChapterCard({ chapter }) {
  const { isDone } = useProgress()
  const isAvailable = chapter.status === 'published'
  const done = isDone(chapter.slug)
//update github pages
  return (
    <Link
      href={isAvailable ? `/chapters/${chapter.slug}` : '#'}
      className={`chapter-card relative block bg-surface border border-border rounded-xl p-6 ${
        isAvailable ? 'cursor-pointer' : 'cursor-default opacity-50'
      }`}
    >
      {/* Done badge */}
      {done && (
        <div className="absolute top-4 right-4 flex items-center gap-1 text-xs text-success">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Done
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl font-black font-mono text-faint">
          {String(chapter.number).padStart(2, '0')}
        </span>
        {isAvailable ? (
          <span className="px-2 py-0.5 text-xs bg-success/10 text-success border border-success/20 rounded-full">
            Available
          </span>
        ) : (
          <span className="px-2 py-0.5 text-xs bg-surface2 text-muted border border-border rounded-full">
            Coming Soon
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold text-text mb-2 leading-snug">
        {chapter.title}
      </h3>
      <p className="text-sm text-muted mb-4 leading-relaxed line-clamp-2">
        {chapter.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {(chapter.tags || []).map(tag => (
            <span key={tag} className={`px-2 py-0.5 text-xs border rounded-full ${tagColors[tag] || 'bg-surface2 text-muted border-border'}`}>
              {tag}
            </span>
          ))}
        </div>
        {chapter.readTime && (
          <span className="text-xs text-muted">{chapter.readTime} min</span>
        )}
      </div>
    </Link>
  )
}
