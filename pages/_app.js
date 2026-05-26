import '../styles/globals.css'
import { ThemeProvider } from '../context/ThemeContext'
import { ProgressProvider } from '../context/ProgressContext'

export default function App({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <Component {...pageProps} />
      </ProgressProvider>
    </ThemeProvider>
  )
}
