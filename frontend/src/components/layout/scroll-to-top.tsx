import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Mengembalikan scroll ke atas dan memindahkan fokus ke `#main`
 * setiap kali path berubah. Fokus tidak dipindah pada render pertama.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const pathChanged = previousPath.current !== pathname
    previousPath.current = pathname

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })

    // Jangan pindahkan fokus pada render pertama (termasuk double effect StrictMode).
    if (!pathChanged) return

    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return null
}
