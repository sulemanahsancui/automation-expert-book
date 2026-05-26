import Link from 'next/link'

const tagColors = {
  'Network': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Browser': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Behavioral': 'bg-green-500/10 text-green-400 border-green-500/20',
  'LLM': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Architecture': 'bg-red-500/10 text-red-400 border-red-500/20',
}

export default function ChapterCard({ chapter, index }) {
  const isAvailable = chapter.status === 'published'

  return (
    <Link
      href={isAvailable ? `/chapters/${chapter.slug}` : '#'}
      className={`chapter-card block bg-[#161b22] border border-[#30363d] rounded-xl p-6 ${
        isAvailable ? 'cursor-pointer' : 'cursor-default opacity-60'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-[#30363d]">
            {String(chapter.number).padStart(2, '0')}
          </span>
          {isAvailable ? (
            <span className="px-2 py-0.5 text-xs bg-[#3fb950]/10 text-[#3fb950] border border-[#3fb950]/20 rounded-full">
              Available
            </span>
          ) : (
            <span className="px-2 py-0.5 text-xs bg-[#30363d] text-[#8b949e] border border-[#30363d] rounded-full">
              Coming Soon
            </span>
          )}
        </div>
        {isAvailable && (
          <svg className="w-5 h-5 text-[#8b949e] group-hover:text-[#58a6ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        )}
      </div>

      <h3 className="text-base font-semibold text-[#e6edf3] mb-2 leading-snug">
        {chapter.title}
      </h3>
      <p className="text-sm text-[#8b949e] mb-4 leading-relaxed line-clamp-2">
        {chapter.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {(chapter.tags || []).map(tag => (
            <span key={tag} className={`px-2 py-0.5 text-xs border rounded-full ${tagColors[tag] || 'bg-[#30363d] text-[#8b949e] border-[#30363d]'}`}>
              {tag}
            </span>
          ))}
        </div>
        {chapter.readTime && (
          <span className="text-xs text-[#8b949e]">{chapter.readTime} min read</span>
        )}
      </div>
    </Link>
  )
}
