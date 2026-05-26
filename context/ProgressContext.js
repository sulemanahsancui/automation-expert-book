import { createContext, useContext, useEffect, useState } from 'react'

const ProgressContext = createContext({ completed: [], markDone: () => {}, isDone: () => false })

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState([])

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('completed_chapters') || '[]')
    setCompleted(saved)
  }, [])

  const markDone = (slug) => {
    if (completed.includes(slug)) return
    const next = [...completed, slug]
    setCompleted(next)
    localStorage.setItem('completed_chapters', JSON.stringify(next))
  }

  const isDone = (slug) => completed.includes(slug)

  return (
    <ProgressContext.Provider value={{ completed, markDone, isDone }}>
      {children}
    </ProgressContext.Provider>
  )
}

export const useProgress = () => useContext(ProgressContext)
