import { useEffect, useState } from 'react'

function extractHeadings(markdown) {
  const lines = markdown.split('\n')
  const headings = []
  for (const line of lines) {
    const m2 = line.match(/^## (.+)/)
    const m3 = line.match(/^### (.+)/)
    if (m2) {
      const text = m2[1]
      const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      headings.push({ id, text, level: 2 })
    } else if (m3) {
      const text = m3[1]
      const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      headings.push({ id, text, level: 3 })
    }
  }
  return headings
}

export default function TableOfContents({ content }) {
  const [active, setActive] = useState('')
  const headings = extractHeadings(content)

  useEffect(() => {
    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-64px 0px -70% 0px', threshold: 0 }
    )

    headings.forEach(h => {
      const el = document.getElementById(h.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [content])

  if (headings.length === 0) return null

  return (
    <aside className="w-56 shrink-0 hidden xl:block">
      <div className="sticky top-20">
        <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">
          On this page
        </div>
        <nav className="space-y-0.5">
          {headings.map(h => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`toc-item block text-xs py-1 transition-all text-muted hover:text-text ${
                h.level === 3 ? 'pl-3' : 'pl-0'
              } ${active === h.id ? 'active' : ''}`}
            >
              {h.text}
            </a>
          ))}
        </nav>
      </div>
    </aside>
  )
}
