import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const chaptersDir = path.join(process.cwd(), 'content/chapters')

export function getAllChapters() {
  const files = fs.readdirSync(chaptersDir).filter(f => f.endsWith('.md'))

  return files.map(filename => {
    const slug = filename.replace('.md', '')
    const raw = fs.readFileSync(path.join(chaptersDir, filename), 'utf-8')
    const { data } = matter(raw)
    return { slug, ...data }
  }).sort((a, b) => a.number - b.number)
}

export function getChapter(slug) {
  const raw = fs.readFileSync(path.join(chaptersDir, `${slug}.md`), 'utf-8')
  const { data, content } = matter(raw)
  return { slug, meta: data, content }
}

export function getChapterSlugs() {
  return fs.readdirSync(chaptersDir)
    .filter(f => f.endsWith('.md'))
    .map(f => ({ params: { slug: f.replace('.md', '') } }))
}
