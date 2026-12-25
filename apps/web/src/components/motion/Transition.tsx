'use client'
import Link, { type LinkProps } from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  createContext, useCallback, useContext, useEffect, useRef,
  type AnchorHTMLAttributes, type MouseEvent, type ReactNode,
} from 'react'
import { Logo } from '../Logo'
import { gsap } from './gsap'

type Navigate = (href: string, from?: HTMLElement | null) => void
const TransitionContext = createContext<Navigate | null>(null)

/**
 * Page transitions.
 * - Default: a dark curtain with a brass line sweeps up over the page, the route changes, the curtain leaves.
 * - From a project image (data-transition-image): the image expands to fill the screen and becomes the
 *   next page's full-bleed cover (a shared-element style transition), then fades away.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const curtain = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const pending = useRef<null | 'curtain' | 'image'>(null)
  const busy = useRef(false)

  const navigate = useCallback<Navigate>(
    (href, from) => {
      if (busy.current) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) return router.push(href)
      busy.current = true

      const img = from?.querySelector('img')
      if (from && img && layer.current) {
        const rect = from.getBoundingClientRect()
        const clone = document.createElement('img')
        clone.src = img.currentSrc || img.src
        clone.alt = ''
        Object.assign(clone.style, {
          position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`,
          objectFit: 'cover', zIndex: '70', willChange: 'left, top, width, height',
        })
        layer.current.appendChild(clone)
        pending.current = 'image'
        gsap.to(clone, {
          left: 0, top: 0, width: window.innerWidth, height: window.innerHeight,
          duration: 0.8, ease: 'expo.inOut',
          onComplete: () => router.push(href),
        })
        return
      }

      pending.current = 'curtain'
      gsap.fromTo(
        curtain.current,
        { yPercent: 100, visibility: 'visible' },
        { yPercent: 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => router.push(href) },
      )
    },
    [router],
  )

  useEffect(() => {
    gsap.set(curtain.current, { yPercent: 100 })
  }, [])

  // When the new route has rendered, play the "out" half of the transition.
  useEffect(() => {
    const kind = pending.current
    if (!kind) return
    pending.current = null
    const id = window.setTimeout(() => {
      if (kind === 'curtain') {
        gsap.to(curtain.current, {
          yPercent: -100, duration: 0.6, ease: 'power3.inOut',
          onComplete: () => { gsap.set(curtain.current, { visibility: 'hidden' }); busy.current = false },
        })
      } else {
        const clones = Array.from(layer.current?.children ?? [])
        gsap.to(clones, {
          opacity: 0, duration: 0.7, delay: 0.25, ease: 'power2.out',
          onComplete: () => { clones.forEach((c) => c.remove()); busy.current = false },
        })
      }
    }, 60)
    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      <div ref={layer} aria-hidden="true" />
      <div
        ref={curtain}
        aria-hidden="true"
        className="invisible fixed inset-0 z-[70] flex items-center justify-center plaster-dark"
      >
        <span className="absolute inset-x-0 top-0 h-px bg-brass" />
        <Logo className="w-28 text-plaster md:w-40" />
      </div>
    </TransitionContext.Provider>
  )
}

type TLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & LinkProps & { children: ReactNode }

/** A next/link that plays the page transition. Wrap an image in [data-transition-image] to expand it. */
export function TLink({ href, onClick, children, ...rest }: TLinkProps) {
  const navigate = useContext(TransitionContext)
  const pathname = usePathname()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    const url = typeof href === 'string' ? href : href.pathname ?? '/'
    if (e.defaultPrevented || !navigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (url.startsWith('http') || url.startsWith('mailto:') || url.startsWith('tel:') || url === pathname) return
    e.preventDefault()
    navigate(url, e.currentTarget.querySelector<HTMLElement>('[data-transition-image]'))
  }
  return (
    <Link href={href} onClick={handle} {...rest}>
      {children}
    </Link>
  )
}
