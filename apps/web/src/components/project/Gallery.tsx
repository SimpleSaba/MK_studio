'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Media } from '@/lib/types'
import { gsap, useGSAP } from '../motion/gsap'
import { RevealImage } from '../motion/Reveal'
import { useLenis } from '../motion/SmoothScroll'

/** Editorial gallery: alternating full, offset and paired images. Click any image to open the lightbox. */
export function Gallery({ images, label, viewLabel }: { images: Media[]; label: string; viewLabel: string }) {
  const [open, setOpen] = useState<number | null>(null)
  if (!images.length) return null

  const layout = (i: number) =>
    [
      'md:col-span-12 aspect-[16/9]',
      'md:col-span-5 md:col-start-2 aspect-[4/5]',
      'md:col-span-5 md:col-start-8 md:mt-48 aspect-[4/5]',
      'md:col-span-8 md:col-start-3 aspect-[3/2]',
    ][i % 4]

  return (
    <section className="px-5 py-24 md:px-10">
      <p className="label mb-12 text-brass">{label} — {String(images.length).padStart(2, '0')}</p>
      <div className="grid gap-6 md:grid-cols-12 md:gap-y-16">
        {images.map((img, i) => (
          <button key={img.url + i} onClick={() => setOpen(i)} className={`group relative block w-full text-left ${layout(i)}`} data-cursor={viewLabel} aria-label={img.alt ?? `${label} ${i + 1}`}>
            <RevealImage media={img} sizes="(min-width: 768px) 70vw, 100vw" className="absolute inset-0" direction={i % 2 ? 'right' : 'up'} parallax={12} />
            <span className="label absolute bottom-3 left-3 text-cream mix-blend-difference">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      {open !== null && <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  )
}

function Lightbox({ images, index, onIndex, onClose }: { images: Media[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const touchX = useRef<number | null>(null)
  const go = useCallback((d: number) => onIndex((index + d + images.length) % images.length), [index, images.length, onIndex])

  const close = useCallback(() => {
    gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: onClose })
  }, [onClose])

  useEffect(() => {
    lenis?.stop()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); lenis?.start() }
  }, [go, close, lenis])

  useGSAP(() => { gsap.from(root.current, { opacity: 0, duration: 0.5 }) }, { scope: root })
  useGSAP(
    () => { gsap.fromTo('[data-lb-img]', { clipPath: 'inset(0 0 0 100%)', scale: 1.05 }, { clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 0.9, ease: 'expo.out' }) },
    { dependencies: [index], scope: root },
  )

  const img = images[index]
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/96 p-4 md:p-16"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <div data-lb-img key={index} className="relative h-full w-full">
        <Image src={img.url} alt={img.alt ?? ''} fill sizes="100vw" quality={85} className="object-contain" />
      </div>
      <button onClick={close} className="label absolute right-5 top-5 text-cream hover:text-brass" data-cursor="✕">Close ✕</button>
      <button onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 p-4 font-display text-4xl text-cream hover:text-brass md:left-6" aria-label="Previous">←</button>
      <button onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 p-4 font-display text-4xl text-cream hover:text-brass md:right-6" aria-label="Next">→</button>
      <span className="label absolute bottom-5 left-1/2 -translate-x-1/2 tabular-nums text-parchment">
        {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
      </span>
    </div>
  )
}
