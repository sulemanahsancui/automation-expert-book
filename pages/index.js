import Head from 'next/head'
import Navbar from '../components/Navbar'
import ChapterCard from '../components/ChapterCard'
import { getAllChapters } from '../lib/chapters'

export default function Home({ chapters }) {
  const published = chapters.filter(c => c.status === 'published').length

  return (
    <>
      <Head>
        <title>The Automation Expert — Web Automation, Bot Detection & AI</title>
        <meta name="description" content="A complete guide to modern web automation, bot detection bypass, browser fingerprinting, and AI-powered scraping with LLMs." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(#58a6ff 1px, transparent 1px), linear-gradient(90deg, #58a6ff 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div className="max-w-4xl mx-auto text-center relative">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#30363d] bg-[#161b22] text-xs text-[#8b949e] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] animate-pulse" />
            Updated daily · {published} of {chapters.length} chapters published
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            The{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#58a6ff] to-[#bc8cff] glow-blue">
              Automation
            </span>
            {' '}Expert
          </h1>

          <p className="text-xl text-[#8b949e] max-w-2xl mx-auto mb-10 leading-relaxed">
            A complete guide to modern web automation, browser fingerprinting, bot detection bypass, and building AI-powered scraping agents with LLMs.
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mb-10">
            {[
              { value: '7', label: 'Modules' },
              { value: '40+', label: 'Code Examples' },
              { value: '100%', label: 'Practical' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-[#58a6ff]">{value}</div>
                <div className="text-xs text-[#8b949e]">{label}</div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <a
            href="/chapters/chapter-1"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-sm hover:bg-[#79b8ff] transition-colors"
          >
            Start Reading
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </section>

      {/* Chapters Grid */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-[#e6edf3]">Chapters</h2>
          <span className="text-sm text-[#8b949e]">{published} available</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {chapters.map((chapter, i) => (
            <ChapterCard key={chapter.slug} chapter={chapter} index={i} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#30363d] py-10 px-6 text-center">
        <p className="text-sm text-[#8b949e]">
          Written by an Automation Expert · New chapter every day
        </p>
      </footer>
    </>
  )
}

export async function getStaticProps() {
  const chapters = getAllChapters()
  return { props: { chapters } }
}
