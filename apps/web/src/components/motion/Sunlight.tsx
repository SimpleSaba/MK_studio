'use client'
import { useRef } from 'react'
import { gsap, MOTION_OK, useGSAP } from './gsap'

type Props = {
  /** Horizontal position of the light */
  className?: string
  /**
   * For long sections: the wall and its light stay on screen while the content scrolls past.
   * With 'pinned', the section moves [data-sunlight] itself.
   */
  held?: 'scroll' | 'pinned'
  /** 'night': yellow light from a street lamp on a dark wall */
  tone?: 'day' | 'night'
}

/**
 * Daylight from a window, falling on a plaster wall. It drifts sideways while you scroll,
 * like the sun moving through a room. Put it first in a `relative overflow-clip` section
 * and make the content `relative`, so the light stays behind it.
 */
export function Sunlight({ className = 'left-[38%]', held, tone = 'day' }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const night = tone === 'night'
  useGSAP(
    () => {
      if (held === 'pinned') return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(root.current!.querySelector('[data-sunlight]'), { xPercent: -22 }, {
          xPercent: 22, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root },
  )
  return (
    <div ref={root} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${held ? '' : 'overflow-hidden'}`}>
      <div className={held ? `${night ? 'plaster-night' : 'plaster'} sticky top-0 h-[100svh] overflow-hidden` : 'relative h-full'}>
        {night && (
          <>
            {/* The glow of the lamp in the room, and now and then a passing car */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_30%_45%,rgb(226_140_48/0.28),transparent_75%)]" />
            <div className="absolute -inset-y-[10%] left-0 w-[34vw] bg-gradient-to-r from-transparent via-[#ffe2ad]/15 to-transparent opacity-0 motion-safe:animate-[headlights_16s_ease-in-out_4s_infinite]" />
          </>
        )}
        {/* The light fades at the top and bottom, so it never breaks at the edge of a section */}
        <div className="absolute inset-0 [mask-image:linear-gradient(transparent,#000_24%,#000_76%,transparent)]">
          <div data-sunlight className={`absolute -top-[15%] h-[130%] w-[75vw] md:w-[42vw] ${className}`}>
            <div className={`grid h-full grid-cols-2 grid-rows-3 gap-4 blur-[10px] md:gap-6 ${night ? 'skew-x-[20deg]' : '-skew-x-[24deg]'}`}>
              {Array.from({ length: 6 }, (_, i) => <span key={i} className={night ? 'bg-[#f5a742]/35' : 'bg-[#fff3df]/40'} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
