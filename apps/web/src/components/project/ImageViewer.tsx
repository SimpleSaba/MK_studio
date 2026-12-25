'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Media } from '@/lib/types'
import { gsap, REDUCED, useGSAP } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'

type Labels = { close: string; prev: string; next: string }

type Props = {
  images: Media[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  title?: string
  labels: Labels
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Photo viewer in a framed panel (about 80% of the screen):
 * the selected photo large on top, a strip of thumbnails below with the current one highlighted.
 * Keys: ← → to move, Esc to close. Swipe on touch screens.
 */
export function ImageViewer({ images, index, onIndex, onClose, title, labels }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const direction = useRef(1)
  const closing = useRef(false)
  const touchX = useRef<number | null>(null)
  const lenis = useLenis()

  const count = images.length
  // A ref, so fast repeated key presses always step from the latest photo
  const current = useRef(index)
  current.current = index
  const go = useCallback(
    (d: number) => {
      direction.current = d
      current.current = (current.current + d + count) % count
      onIndex(current.current)
    },
    [count, onIndex],
  )
  const select = (i: number) => {
    direction.current = i >= current.current ? 1 : -1
    current.current = i
    onIndex(i)
  }

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const reduce = window.matchMedia(REDUCED).matches
    gsap.to(panel.current, { opacity: 0, scale: 0.97, duration: reduce ? 0 : 0.35, ease: 'power2.in' })
    gsap.to(root.current, { opacity: 0, duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.1, onComplete: onClose })
  }, [onClose])

  // Stop page scroll, keys, focus in / focus back
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    lenis?.stop()
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = 'hidden'
    closeBtn.current?.focus()

    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Tab') {
        // keep focus inside the dialog
        const items = root.current?.querySelectorAll<HTMLElement>('button')
        if (!items?.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      html.style.overflow = overflow
      lenis?.start()
      before?.focus?.({ preventScroll: true })
    }
  }, [go, close, lenis])

  // Wheel: never scroll the page; over the thumbnails, scroll them sideways
  useEffect(() => {
    const el = root.current!
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const s = strip.current
      if (s && s.contains(e.target as Node)) s.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  // Keep the selected thumbnail in view
  useEffect(() => {
    const s = strip.current
    const thumb = s?.children[index] as HTMLElement | undefined
    if (!s || !thumb) return
    const left = thumb.offsetLeft - (s.clientWidth - thumb.clientWidth) / 2
    s.scrollTo({ left, behavior: window.matchMedia(REDUCED).matches ? 'auto' : 'smooth' })
  }, [index])

  // Open animation
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(root.current, { opacity: 0, duration: 0.45, ease: 'power2.out' })
        gsap.from(panel.current, { opacity: 0, scale: 0.96, y: 24, duration: 0.9, ease: 'expo.out', delay: 0.05 })
      })
    },
    { scope: root },
  )

  // Photo change: wipe in from the side we are moving to
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(root)
        const from = direction.current > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
        gsap.fromTo(q('[data-viewer-img]'), { clipPath: from }, { clipPath: 'inset(0 0% 0 0%)', duration: 0.9, ease: 'expo.out' })
        gsap.fromTo(q('[data-viewer-img] img'), { scale: 1.06 }, { scale: 1, duration: 1.2, ease: 'expo.out' })
      })
    },
    { dependencies: [index], scope: root },
  )

  const img = images[index]
  if (!img) return null

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-lenis-prevent
      className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/85 p-3 backdrop-blur-md md:p-8"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div ref={panel} className="relative flex h-[88svh] w-full flex-col border border-brass/35 bg-espresso md:h-[85vh] md:w-[80vw]">
        {/* Art Deco corners */}
        <span aria-hidden className="pointer-events-none absolute -left-px -top-px h-6 w-6 border-l border-t border-brass" />
        <span aria-hidden className="pointer-events-none absolute -right-px -top-px h-6 w-6 border-r border-t border-brass" />
        <span aria-hidden className="pointer-events-none absolute -bottom-px -left-px h-6 w-6 border-b border-l border-brass" />
        <span aria-hidden className="pointer-events-none absolute -bottom-px -right-px h-6 w-6 border-b border-r border-brass" />

        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-umber px-4 py-3 md:px-6 md:py-4">
          <p className="truncate font-display text-xl italic text-cream md:text-3xl">{title}</p>
          <div className="flex shrink-0 items-center gap-5 md:gap-8">
            <span className="label tabular-nums text-parchment/80" aria-live="polite">
              <span className="text-cream">{pad(index + 1)}</span> / {pad(count)}
            </span>
            <button ref={closeBtn} onClick={close} className="label text-cream transition-colors hover:text-brass" data-cursor="✕">
              {labels.close} ✕
            </button>
          </div>
        </div>

        {/* Selected photo */}
        <div
          className="relative min-h-0 flex-1 overflow-hidden"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
        >
          <div data-viewer-img key={index} className="absolute inset-3 md:inset-6">
            <Image src={img.url} alt={img.alt ?? ''} fill sizes="80vw" quality={75} className="object-contain" />
          </div>
          {count > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                aria-label={labels.prev}
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/30 bg-ink/50 font-display text-2xl text-cream backdrop-blur transition-colors hover:border-brass hover:bg-brass hover:text-ink md:left-6 md:h-14 md:w-14"
              >
                ←
              </button>
              <button
                onClick={() => go(1)}
                aria-label={labels.next}
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/30 bg-ink/50 font-display text-2xl text-cream backdrop-blur transition-colors hover:border-brass hover:bg-brass hover:text-ink md:right-6 md:h-14 md:w-14"
              >
                →
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {count > 1 && (
          <div
            ref={strip}
            className="flex shrink-0 gap-2 overflow-x-auto border-t border-umber px-4 py-3 [scrollbar-width:none] md:gap-3 md:px-6 md:py-4 [&::-webkit-scrollbar]:hidden"
          >
            {images.map((m, i) => (
              <button
                key={m.url + i}
                onClick={() => select(i)}
                aria-label={`${i + 1} / ${count}`}
                aria-current={i === index}
                className={`relative h-14 w-20 shrink-0 overflow-hidden transition-[opacity,outline-color] duration-500 md:h-[72px] md:w-28 ${
                  i === index
                    ? 'opacity-100 outline outline-1 outline-offset-2 outline-brass'
                    : 'opacity-40 outline outline-1 outline-offset-2 outline-transparent hover:opacity-80'
                }`}
              >
                <Image src={m.url} alt="" fill sizes="112px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
