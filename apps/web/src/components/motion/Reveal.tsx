'use client'
import Image from 'next/image'
import { useRef, type ElementType, type ReactNode } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from './gsap'
import { onIntroReady } from './intro'

type SplitProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  /** 'lines' slide up from a mask; 'chars' rise letter by letter */
  by?: 'lines' | 'chars' | 'words'
  /** Play on load (after the preloader) instead of on scroll */
  intro?: boolean
  delay?: number
  stagger?: number
}

/** Text that rises out of a mask, line by line or letter by letter. */
export function SplitReveal({ as: Tag = 'div', children, className, by = 'lines', intro, delay = 0, stagger }: SplitProps) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref)
      mm.add(MOTION_OK, () => {
        let split: SplitText | null = null
        let off = () => {}
        const build = () => {
          split = SplitText.create(ref.current!, {
            type: by === 'lines' ? 'lines' : `lines,${by}`,
            mask: 'lines',
            linesClass: 'sl',
            autoSplit: true,
            onSplit(self) {
              const targets = by === 'lines' ? self.lines : by === 'words' ? self.words : self.chars
              return gsap.from(targets, {
                yPercent: 115,
                rotate: by === 'chars' ? 6 : 0,
                duration: by === 'chars' ? 1.4 : 1.25,
                ease: 'expo.out',
                stagger: stagger ?? (by === 'chars' ? 0.035 : 0.09),
                delay,
                scrollTrigger: intro ? undefined : { trigger: ref.current, start: 'top 88%', once: true },
              })
            },
          })
        }
        gsap.set(ref.current, { visibility: 'hidden' })
        const go = () => { gsap.set(ref.current, { visibility: 'visible' }); build() }
        if (intro) off = onIntroReady(go)
        else go()
        return () => { off(); split?.revert() }
      })
    },
    { scope: ref },
  )
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/** Words fade from dim to full as you scroll through a paragraph. */
export function ScrubText({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref)
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(ref.current!, { type: 'words' })
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: true } },
        )
        return () => split.revert()
      })
    },
    { scope: ref },
  )
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  )
}

type RevealImageProps = {
  media: Media
  className?: string
  sizes: string
  preload?: boolean
  /** Parallax strength as % of the image height (0 to disable) */
  parallax?: number
  direction?: 'up' | 'left' | 'right'
  quality?: number
}

/** An image that unveils with a clip-path wipe and drifts inside its frame (parallax). */
export function RevealImage({ media, className = '', sizes, preload, parallax = 10, direction = 'up', quality = 75 }: RevealImageProps) {
  const frame = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia(frame)
      mm.add(MOTION_OK, () => {
        const img = frame.current!.querySelector('img')
        const from =
          direction === 'left' ? 'inset(0 100% 0 0)' : direction === 'right' ? 'inset(0 0 0 100%)' : 'inset(100% 0 0 0)'
        gsap.fromTo(
          frame.current,
          { clipPath: from },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: frame.current, start: 'top 90%', once: true } },
        )
        gsap.fromTo(img, { scale: 1.35 }, { scale: 1.12, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: frame.current, start: 'top 90%', once: true } })
        if (parallax) {
          gsap.fromTo(
            img,
            { yPercent: -parallax / 2 },
            { yPercent: parallax / 2, ease: 'none', scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        }
      })
      return () => mm.revert()
    },
    { scope: frame },
  )
  return (
    <div ref={frame} className={`reveal-frame ${className}`}>
      <Image
        src={media.url}
        alt={media.alt ?? ''}
        fill
        sizes={sizes}
        preload={preload}
        quality={quality}
        className="object-cover"
      />
    </div>
  )
}

export function refreshScroll() {
  ScrollTrigger.refresh()
}
