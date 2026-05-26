import { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import TableOfContents from '../../components/TableOfContents'
import BackToTop from '../../components/BackToTop'
import { getAllChapters, getChapter, getChapterSlugs } from '../../lib/chapters'
import { useProgress } from '../../context/ProgressContext'
import { useRouter } from 'next/router'

/* ── Copy Button ── */
function CopyButton({ code }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
      className="copy-btn absolute top-2.5 right-2.5 px-2.5 py-1 text-xs bg-surface2 text-muted hover:text-text rounded transition-all border border-border"
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

/* ── Callout detection ── */
function parseCallout(children) {
  const text = Array.isArray(children)
    ? children.map(c => typeof c === 'string' ? c : (c?.props?.children || '')).join('')
    : String(children || '')

  const types = {
    'NOTE': { cls: 'callout-note', icon: '📘', label: 'Note' },
    'TIP': { cls: 'callout-tip', icon: '💡', label: 'Tip' },
    'WARNING': { cls: 'callout-warning', icon: '⚠️', label: 'Warning' },
    'DANGER': { cls: 'callout-danger', icon: '🚫', label: 'Danger' },
    'EXERCISE': { cls: 'callout-exercise', icon: '🏋️', label: 'Exercise' },
  }

  for (const [key, val] of Object.entries(types)) {
    if (text.startsWith(key + ':') || text.startsWith('**' + key + '**')) {
      return val
    }
  }
  return null
}

/* ── Markdown Components ── */
const makeComponents = (fontSize) => ({
  code({ inline, className, children }) {
    const match = /language-(\w+)/.exec(className || '')
    const code = String(children).replace(/\n$/, '')
    if (!inline && match) {
      return (
        <div className="code-wrapper relative my-6">
          <div className="flex items-center justify-between bg-surface border border-border border-b-0 rounded-t-lg px-4 py-2">
            <span className="text-xs text-muted font-mono">{match[1]}</span>
            <CopyButton code={code} />
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            showLineNumbers
            PreTag="div"
            customStyle={{ margin: 0, borderRadius: '0 0 8px 8px', border: '1px solid var(--border)', borderTop: 'none', fontSize: '0.875rem' }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      )
    }
    return <code className="px-1.5 py-0.5 text-sm bg-surface2 border border-border rounded text-[#ff7b72] font-mono">{children}</code>
  },
  blockquote({ children }) {
    const firstChild = Array.isArray(children) ? children[0] : children
    const innerText = firstChild?.props?.children
    const callout = parseCallout(innerText)
    if (callout) {
      return (
        <div className={`callout ${callout.cls}`}>
          <span className="callout-icon">{callout.icon}</span>
          <div>
            <span className="callout-label">{callout.label}: </span>
            {innerText}
          </div>
        </div>
      )
    }
    return (
      <blockquote className="my-6 pl-4 border-l-4 border-accent bg-accent/5 py-3 pr-4 rounded-r-lg text-muted italic">
        {children}
      </blockquote>
    )
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto my-6 rounded-lg border border-border">
        <table className="w-full text-sm border-collapse">{children}</table>
      </div>
    )
  },
  th({ children }) {
    return <th className="px-4 py-2.5 text-left bg-surface2 border-b border-border text-text font-semibold text-xs uppercase tracking-wider">{children}</th>
  },
  td({ children }) {
    return <td className="px-4 py-2.5 border-b border-border text-muted last:border-0">{children}</td>
  },
  h1({ children }) {
    return <h1 className="text-3xl font-extrabold text-white mt-8 mb-4 scroll-mt-20">{children}</h1>
  },
  h2({ children }) {
    const id = String(children).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    return <h2 id={id} className="text-2xl font-bold text-white mt-14 mb-4 scroll-mt-20 pb-2 border-b border-border">{children}</h2>
  },
  h3({ children }) {
    const id = String(children).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    return <h3 id={id} className="text-xl font-semibold text-text mt-10 mb-3 scroll-mt-20">{children}</h3>
  },
  h4({ children }) {
    return <h4 className="text-base font-semibold text-text mt-6 mb-2">{children}</h4>
  },
  p({ children }) {
    return <p className="text-muted leading-[1.85] mb-5">{children}</p>
  },
  ul({ children }) {
    return <ul className="space-y-2 text-muted mb-5 pl-5 list-disc">{children}</ul>
  },
  ol({ children }) {
    return <ol className="space-y-2 text-muted mb-5 pl-5 list-decimal">{children}</ol>
  },
  li({ children }) {
    return <li className="leading-relaxed pl-1">{children}</li>
  },
  hr() {
    return <hr className="border-border my-12" />
  },
  strong({ children }) {
    return <strong className="text-text font-semibold">{children}</strong>
  },
  a({ href, children }) {
    return <a href={href} className="text-accent hover:text-accent-h underline underline-offset-2 transition-colors" target={href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{children}</a>
  },
})

/* ── Font size control ── */
const FONT_SIZES = [
  { id: 'sm', label: 'A', cls: 'text-sm' },
  { id: 'base', label: 'A', cls: 'text-base' },
  { id: 'lg', label: 'A', cls: 'text-lg' },
]

export default function ChapterPage({ chapter, chapters, prev, next }) {
  const [progress, setProgress] = useState(0)
  const [fontSize, setFontSize] = useState('base')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [shared, setShared] = useState(false)
  const { markDone, isDone } = useProgress()
  const done = isDone(chapter.slug)
  const router = useRouter()

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      setProgress(el.scrollHeight - el.clientHeight > 0
        ? (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100
        : 0)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowLeft' && prev) router.push(`/chapters/${prev.slug}`)
      if (e.key === 'ArrowRight' && next) router.push(`/chapters/${next.slug}`)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [prev, next, router])

  const share = () => {
    navigator.clipboard.writeText(window.location.href)
    setShared(true)
    setTimeout(() => setShared(false), 2000)
  }

  const fontCls = FONT_SIZES.find(f => f.id === fontSize)?.cls || 'text-base'

  return (
    <>
      <Head>
        <title>{chapter.meta.title} — The Automation Expert</title>
        <meta name="description" content={chapter.meta.description} />
      </Head>

      <div id="progress-bar" style={{ width: `${progress}%` }} />

      <Navbar chapters={chapters} onMobileMenu={() => setMobileOpen(true)} />

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 search-overlay" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-bg border-r border-border overflow-y-auto animate-slide-up pt-14">
            <Sidebar chapters={chapters} mobile onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-20 flex gap-8">
        {/* Left sidebar */}
        <div className="w-64 shrink-0 hidden lg:block">
          <Sidebar chapters={chapters} />
        </div>

        {/* Main content */}
        <main className="min-w-0 flex-1 py-10 max-w-3xl">
          {/* Chapter header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-5xl font-black font-mono text-faint">
                {String(chapter.meta.number).padStart(2, '0')}
              </span>
              <div className="h-px flex-1 bg-border" />
              <div className="flex gap-1.5">
                {(chapter.meta.tags || []).map(tag => (
                  <span key={tag} className="px-2 py-0.5 text-xs bg-surface text-muted border border-border rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 leading-tight">
              {chapter.meta.title}
            </h1>
            <p className="text-lg text-muted leading-relaxed">{chapter.meta.description}</p>

            <div className="flex items-center gap-6 mt-5 pt-5 border-t border-border">
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {chapter.meta.readTime} min read
              </div>
              {chapter.meta.date && (
                <div className="text-xs text-muted">{chapter.meta.date}</div>
              )}
              <div className="flex-1" />

              {/* Font size */}
              <div className="flex items-center gap-0.5 border border-border rounded-lg overflow-hidden">
                {FONT_SIZES.map(f => (
                  <button
                    key={f.id}
                    onClick={() => setFontSize(f.id)}
                    className={`px-2.5 py-1 text-xs transition-colors ${fontSize === f.id ? 'bg-accent text-bg' : 'text-muted hover:text-text'}`}
                    style={{ fontSize: f.id === 'sm' ? '11px' : f.id === 'lg' ? '15px' : '13px' }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Share */}
              <button
                onClick={share}
                className="flex items-center gap-1.5 text-xs text-muted hover:text-text transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                {shared ? 'Copied!' : 'Share'}
              </button>
            </div>
          </div>

          {/* Content */}
          <article className={`${fontCls}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={makeComponents(fontSize)}>
              {chapter.content}
            </ReactMarkdown>
          </article>

          {/* Mark as done */}
          {!done && (
            <div className="mt-12 p-6 bg-surface border border-border rounded-xl text-center">
              <p className="text-sm text-muted mb-4">Finished reading this chapter?</p>
              <button
                onClick={() => markDone(chapter.slug)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-success text-bg font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Mark as Complete
              </button>
            </div>
          )}
          {done && (
            <div className="mt-12 p-4 bg-success/10 border border-success/20 rounded-xl flex items-center gap-3 text-success text-sm font-medium">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              You completed this chapter!
            </div>
          )}

          {/* Keyboard hint */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-faint">
            {prev && <span><kbd>←</kbd> Previous chapter</span>}
            {next && <span><kbd>→</kbd> Next chapter</span>}
          </div>

          {/* Prev / Next navigation */}
          <div className="flex gap-4 mt-8 pt-8 border-t border-border">
            {prev ? (
              <Link href={`/chapters/${prev.slug}`} className="flex-1 group p-4 border border-border rounded-xl hover:border-accent/40 transition-all">
                <div className="text-xs text-muted mb-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </div>
                <div className="text-sm font-semibold text-text group-hover:text-accent transition-colors">{prev.title}</div>
              </Link>
            ) : <div className="flex-1" />}
            {next && (
              <Link href={`/chapters/${next.slug}`} className="flex-1 group p-4 border border-border rounded-xl hover:border-accent/40 transition-all text-right">
                <div className="text-xs text-muted mb-1 flex items-center gap-1 justify-end">
                  Next
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <div className="text-sm font-semibold text-text group-hover:text-accent transition-colors">{next.title}</div>
              </Link>
            )}
          </div>
        </main>

        {/* Right TOC */}
        <TableOfContents content={chapter.content} />
      </div>

      <BackToTop />
    </>
  )
}

export async function getStaticPaths() {
  return { paths: getChapterSlugs(), fallback: false }
}

export async function getStaticProps({ params }) {
  const chapter = getChapter(params.slug)
  const chapters = getAllChapters()
  const idx = chapters.findIndex(c => c.slug === params.slug)
  return {
    props: {
      chapter,
      chapters,
      prev: idx > 0 ? chapters[idx - 1] : null,
      next: idx < chapters.length - 1 ? chapters[idx + 1] : null,
    }
  }
}
