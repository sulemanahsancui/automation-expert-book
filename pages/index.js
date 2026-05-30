import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import ChapterCard from '../components/ChapterCard'
import { getAllChapters } from '../lib/chapters'
import { useProgress } from '../context/ProgressContext'

const OUTCOMES = [
  { icon: '🔍', title: 'Understand Bot Detection', desc: 'Know exactly what signals websites collect and how risk scores are calculated.' },
  { icon: '🧬', title: 'Master Fingerprinting', desc: 'Canvas, WebGL, TLS, navigator — defeat every layer of browser fingerprinting.' },
  { icon: '🤖', title: 'LLM-Powered Automation', desc: 'Build scrapers that reason, adapt, and recover from blocks automatically.' },
  { icon: '🏗️', title: 'Production Architecture', desc: 'Deploy scalable, resilient automation pipelines that run at scale.' },
]
// update
export default function Home({ chapters }) {
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState('All')
  const { completed } = useProgress()

  const allTags = ['All', ...new Set(chapters.flatMap(c => c.tags || []))]
  const published = chapters.filter(c => c.status === 'published').length

  const filtered = chapters.filter(c => {
    const matchSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase())
    const matchTag = activeTag === 'All' || (c.tags || []).includes(activeTag)
    return matchSearch && matchTag
  })

  return (
    <>
      <Head>
        <title>The Automation Expert — Web Automation, Bot Detection & LLMs</title>
        <meta name="description" content="A complete guide to modern web automation, bot detection bypass, browser fingerprinting, and AI-powered scraping." />
      </Head>

      <Navbar chapters={chapters} />

      {/* Hero */}
      <section className="hero-gradient pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-[0.025]" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-surface text-xs text-muted mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            Updated daily · {published} of {chapters.length} chapters published
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-[1.05] tracking-tight glow-text">
            The{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple">
              Automation
            </span>
            {' '}Expert
          </h1>

          <p className="text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            A complete guide to modern web automation, browser fingerprinting, bot detection bypass, and building AI-powered scraping agents with LLMs.
          </p>

          <div className="flex items-center justify-center gap-10 mb-10">
            {[
              { value: '7', label: 'Modules' },
              { value: '40+', label: 'Code Examples' },
              { value: completed.length || '0', label: 'Completed' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-black text-accent">{value}</div>
                <div className="text-xs text-muted mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3">
            <Link
              href="/chapters/chapter-1"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-bg font-semibold text-sm hover:bg-accent-h transition-colors"
            >
              Start Reading
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-surface border border-border text-text font-semibold text-sm hover:border-accent/40 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </section>

      {/* What You'll Learn */}
      <section className="border-t border-border py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-text text-center mb-10">What You'll Learn</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OUTCOMES.map(({ icon, title, desc }) => (
              <div key={title} className="bg-surface border border-border rounded-xl p-5">
                <div className="text-2xl mb-3">{icon}</div>
                <h3 className="font-semibold text-text text-sm mb-1.5">{title}</h3>
                <p className="text-xs text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapters */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
          <h2 className="text-2xl font-bold text-text">Chapters</h2>
          <div className="flex-1" />
          {/* Search */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter chapters..."
              className="pl-9 pr-4 py-2 text-sm bg-surface border border-border rounded-lg text-text placeholder-muted focus:outline-none focus:border-accent/50 transition-colors w-48"
            />
          </div>
        </div>

        {/* Tag filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                activeTag === tag
                  ? 'bg-accent text-bg border-accent'
                  : 'bg-surface text-muted border-border hover:border-accent/40 hover:text-text'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(chapter => (
            <ChapterCard key={chapter.slug} chapter={chapter} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted">
            No chapters match your search.
          </div>
        )}
      </main>

      <footer className="border-t border-border py-10 px-6 text-center">
        <p className="text-sm text-muted">
          The Automation Expert · Written by an automation engineer, for automation engineers.
        </p>
        <p className="text-xs text-faint mt-2">New chapter added every day.</p>
      </footer>
    </>
  )
}

export async function getStaticProps() {
  const chapters = getAllChapters()
  return { props: { chapters } }
}
