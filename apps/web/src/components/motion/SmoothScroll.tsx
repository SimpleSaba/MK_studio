'use client'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from './gsap'

const LenisContext = createContext<Lenis | null>(null)
export const useLenis = () => useContext(LenisContext)

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const pathname = usePathname()
  const first = useRef(true)
  const current = useRef(pathname)
  const positions = useRef(new Map<string, number>())
  const backTo = useRef<string | null>(null)

  useLayoutEffect(() => {
    current.current = pathname
  }, [pathname])

  // Remember the scroll position of each page, for the browser's Back / Forward buttons
  useEffect(() => {
    const save = () => {
      if (window.location.pathname === current.current) positions.current.set(current.current, window.scrollY)
    }
    const pop = () => {
      backTo.current = window.location.pathname === current.current ? null : window.location.pathname
    }
    window.addEventListener('scroll', save, { passive: true })
    window.addEventListener('popstate', pop)
    return () => {
      window.removeEventListener('scroll', save)
      window.removeEventListener('popstate', pop)
    }
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const instance = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  // New page: jump to top (Back / Forward: to where the visitor was) and let ScrollTrigger measure the new layout.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const y = backTo.current === pathname ? (positions.current.get(pathname) ?? 0) : 0
    backTo.current = null
    const jump = () => {
      lenis?.resize()
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
    }
    jump()
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (y > 0) jump()
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, lenis])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
