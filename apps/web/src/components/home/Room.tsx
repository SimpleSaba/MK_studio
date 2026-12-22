'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { Marquee } from '../motion/Extras'

type Props = {
  image: Media
  names: string[]
  /** The part of the photo seen through the closed window, and kept on upright phone screens */
  focus?: 'center' | 'right'
}

/**
 * The one section that is not plaster. An arched window in the wall opens while you scroll,
 * until you stand in a bright room that fills the screen; the project names then pass through it.
 */
export function Room({ image, names, focus = 'center' }: Props) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add({ ok: MOTION_OK, wide: '(min-width: 768px)' }, (ctx) => {
        const { ok, wide } = ctx.conditions as { ok: boolean; wide: boolean }
        if (!ok) return
        // Same numbers as the wooden frame below
        const closed = wide ? '16% 36% 12% 36%' : '18% 16% 18% 16%'
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        })
          .fromTo(q('[data-opening]'),
            { clipPath: `inset(${closed} round 50vw 50vw 0vw 0vw)` },
            { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', duration: 0.57, ease: 'power2.inOut' }, 0.08)
          .fromTo(q('[data-room]'),
            wide && focus === 'right' ? { scale: 2, xPercent: -8, transformOrigin: '100% 62%' } : { scale: 1.3, xPercent: 0, transformOrigin: '50% 50%' },
            { scale: 1, xPercent: 0, duration: 0.7, ease: 'power1.inOut' }, 0)
          .fromTo(q('[data-frame]'), { opacity: 1 }, { opacity: 0, duration: 0.09 }, 0.03)
          .fromTo(q('[data-names]'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.55)
          .to({}, { duration: 0.2 }, 0.8)
      })
    },
    { scope: root, dependencies: [focus], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="relative h-[100svh] motion-safe:h-[260svh]">
      <div className="plaster sticky top-0 h-[100svh] overflow-hidden">
        <div data-opening className="absolute inset-0 bg-umber">
          <Image
            data-room
            src={image.url}
            alt={image.alt ?? ''}
            fill
            sizes="max(100vw, 179vh)"
            quality={85}
            className={`object-cover ${focus === 'right' ? 'portrait:object-right' : ''}`}
          />
          <div data-names className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/50 to-transparent pb-4 pt-28 md:pb-4">
            <Marquee items={names} className="py-4 text-cream md:py-7" />
          </div>
        </div>
        {/* The window: a wooden arch with bars. Without motion the room is already open. */}
        <div
          data-frame
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[16%] inset-y-[18%] overflow-hidden rounded-t-full border-[8px] border-umber motion-reduce:hidden md:inset-x-[36%] md:bottom-[12%] md:top-[16%] md:border-[12px]"
        >
          <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-umber" />
          <span className="absolute inset-x-0 top-[36%] h-1.5 bg-umber" />
          <span className="absolute inset-x-0 top-[68%] h-1.5 bg-umber" />
        </div>
      </div>
    </section>
  )
}
