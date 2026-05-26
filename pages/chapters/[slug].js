import { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { getAllChapters, getChapter, getChapterSlugs } from '../../lib/chapters'

function CopyButton({ code }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className="copy-btn absolute top-3 right-3 px-2.5 py-1 text-xs bg-[#30363d] text-[#8b949e] hover:text-[#e6edf3] rounded-md transition-all"
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

const components = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')
    const code = String(children).replace(/\n$/, '')

    if (!inline && match) {
      return (
        <div className="code-wrapper relative my-6">
          <div className="flex items-center justify-between bg-[#1c2128] border border-[#30363d] border-b-0 rounded-t-lg px-4 py-2">
            <span className="text-xs text-[#8b949e] font-mono">{match[1]}</span>
            <CopyButton code={code} />
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderRadius: '0 0 8px 8px',
              border: '1px solid #30363d',
              borderTop: 'none',
              fontSize: '0.875rem',
            }}
            {...props}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      )
    }
    return <code className={className} {...props}>{children}</code>
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse border border-[#30363d]">
          {children}
        </table>
      </div>
    )
  },
  th({ children }) {
    return <th className="px-4 py-2.5 text-left bg-[#161b22] border border-[#30363d] text-[#e6edf3] font-semibold">{children}</th>
  },
  td({ children }) {
    return <td className="px-4 py-2.5 border border-[#30363d] text-[#8b949e]">{children}</td>
  },
  blockquote({ children }) {
    return (
      <blockquote className="my-6 pl-4 border-l-4 border-[#58a6ff] bg-[#58a6ff]/5 py-3 pr-4 rounded-r-lg italic text-[#8b949e]">
        {children}
      </blockquote>
    )
  },
  h2({ children }) {
    const id = String(children).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    return <h2 id={id} className="text-2xl font-bold text-white mt-12 mb-4 scroll-mt-20">{children}</h2>
  },
  h3({ children }) {
    const id = String(children).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    return <h3 id={id} className="text-xl font-semibold text-[#e6edf3] mt-8 mb-3 scroll-mt-20">{children}</h3>
  },
  h4({ children }) {
    return <h4 className="text-base font-semibold text-[#e6edf3] mt-6 mb-2">{children}</h4>
  },
  p({ children }) {
    return <p className="text-[#8b949e] leading-7 mb-4">{children}</p>
  },
  ul({ children }) {
    return <ul className="list-disc list-inside space-y-1.5 text-[#8b949e] mb-4 pl-4">{children}</ul>
  },
  ol({ children }) {
    return <ol className="list-decimal list-inside space-y-1.5 text-[#8b949e] mb-4 pl-4">{children}</ol>
  },
  li({ children }) {
    return <li className="leading-relaxed">{children}</li>
  },
  hr() {
    return <hr className="border-[#30363d] my-10" />
  },
  strong({ children }) {
    return <strong className="text-[#e6edf3] font-semibold">{children}</strong>
  },
}

export default function ChapterPage({ chapter, chapters, prev, next }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const scrolled = el.scrollTop
      const total = el.scrollHeight - el.clientHeight
      setProgress(total > 0 ? (scrolled / total) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Head>
        <title>{chapter.meta.title} — The Automation Expert</title>
        <meta name="description" content={chapter.meta.description} />
      </Head>

      {/* Reading progress */}
      <div id="progress-bar" style={{ width: `${progress}%` }} />

      <Navbar />

      <div className="max-w-7xl mx-auto px-6 pt-20 flex gap-10">
        <Sidebar chapters={chapters} />

        {/* Main content */}
        <main className="min-w-0 flex-1 py-10">
          {/* Chapter header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl font-black text-[#30363d] font-mono">
                {String(chapter.meta.number).padStart(2, '0')}
              </span>
              <div className="h-px flex-1 bg-[#30363d]" />
              <div className="flex gap-1.5">
                {(chapter.meta.tags || []).map(tag => (
                  <span key={tag} className="px-2 py-0.5 text-xs bg-[#161b22] text-[#8b949e] border border-[#30363d] rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <h1 className="text-4xl font-extrabold text-white mb-3 leading-tight">
              {chapter.meta.title}
            </h1>
            <p className="text-lg text-[#8b949e]">{chapter.meta.description}</p>

            <div className="flex items-center gap-4 mt-4 text-xs text-[#484f58]">
              {chapter.meta.readTime && <span>{chapter.meta.readTime} min read</span>}
              {chapter.meta.date && <span>Published {chapter.meta.date}</span>}
            </div>
          </div>

          {/* Chapter content */}
          <article>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={components}
            >
              {chapter.content}
            </ReactMarkdown>
          </article>

          {/* Prev / Next navigation */}
          <div className="flex gap-4 mt-16 pt-8 border-t border-[#30363d]">
            {prev && (
              <Link
                href={`/chapters/${prev.slug}`}
                className="flex-1 group p-4 border border-[#30363d] rounded-xl hover:border-[#58a6ff]/40 transition-all"
              >
                <div className="text-xs text-[#8b949e] mb-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous Chapter
                </div>
                <div className="text-sm font-semibold text-[#e6edf3] group-hover:text-[#58a6ff] transition-colors">
                  {prev.title}
                </div>
              </Link>
            )}
            {next && (
              <Link
                href={`/chapters/${next.slug}`}
                className="flex-1 group p-4 border border-[#30363d] rounded-xl hover:border-[#58a6ff]/40 transition-all text-right"
              >
                <div className="text-xs text-[#8b949e] mb-1 flex items-center gap-1 justify-end">
                  Next Chapter
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <div className="text-sm font-semibold text-[#e6edf3] group-hover:text-[#58a6ff] transition-colors">
                  {next.title}
                </div>
              </Link>
            )}
          </div>
        </main>
      </div>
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
  const prev = idx > 0 ? chapters[idx - 1] : null
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null

  return { props: { chapter, chapters, prev, next } }
}
