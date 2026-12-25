'use client'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { Magnetic } from '../motion/Extras'
import { SplitReveal } from '../motion/Reveal'

/** Loaded when a photo is opened */
const ImageViewer = dynamic(() => import('./ImageViewer').then((m) => m.ImageViewer), { ssr: false })

type Labels = {
  photos: string
  seeAll: string
  more: string
  view: string
  drag: string
  close: string
  prev: string
  next: string
}

type Props = {
  number: number
  title: string
  carousel: Media[]
  more: Media[]
  labels: Labels
}

const pad = (n: number) => String(n).padStart(2, '0')
// Alternating frame shapes give the row a rhythm (all slides share one height)
const shapes = ['aspect-[4/5]', 'aspect-[3/2]', 'aspect-[4/5]', 'aspect-[4/3]', 'aspect-[4/5]']

/**
 * One room of a project: a title, a carousel of up to 5 photos and, at the end,
 * a "See all photos" card that opens the viewer with every photo of the room.
 */
export function RoomCarousel({ number, title, carousel, more, labels }: Props) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false })
  const [current, setCurrent] = useState(0)
  const [open, setOpen] = useState<number | null>(null)

  const all = [...carousel, ...more]
  const slideCount = carousel.length + (more.length ? 1 : 0)

  // Progress line + counter follow the scroll position
  useEffect(() => {
    const el = track.current!
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      const progress = max > 0 ? el.scrollLeft / max : 1
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(progress, 0.02)})`
      const padLeft = parseFloat(getComputedStyle(el).paddingLeft)
      const slides = Array.from(el.children) as HTMLElement[]
      let nearest = 0
      slides.forEach((s, i) => {
        if (Math.abs(s.offsetLeft - padLeft - el.scrollLeft) < Math.abs(slides[nearest].offsetLeft - padLeft - el.scrollLeft)) nearest = i
      })
      if (progress > 0.98) nearest = slides.length - 1
      setCurrent(nearest)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const scrollToSlide = (i: number) => {
    const el = track.current!
    const target = el.children[Math.max(0, Math.min(i, el.children.length - 1))] as HTMLElement
    const padLeft = parseFloat(getComputedStyle(el).paddingLeft)
    el.scrollTo({ left: target.offsetLeft - padLeft, behavior: 'smooth' })
  }

  // Mouse drag (touch screens and trackpads scroll natively)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = track.current!
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      track.current!.style.scrollSnapType = 'none'
      track.current!.setPointerCapture(e.pointerId)
    }
    if (d.moved) track.current!.scrollLeft = d.startLeft - dx
  }
  const endDrag = () => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    if (d.moved) {
      const el = track.current!
      const padLeft = parseFloat(getComputedStyle(el).paddingLeft)
      const slides = Array.from(el.children) as HTMLElement[]
      const target = slides.reduce((best, s) =>
        Math.abs(s.offsetLeft - padLeft - el.scrollLeft) < Math.abs(best.offsetLeft - padLeft - el.scrollLeft) ? s : best,
      )
      el.scrollTo({ left: target.offsetLeft - padLeft, behavior: 'smooth' })
      // turn snapping back on after the smooth scroll settles
      setTimeout(() => (el.style.scrollSnapType = ''), 500)
    }
  }
  // A drag must not count as a click on a photo
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.stopPropagation()
      e.preventDefault()
      drag.current.moved = false
    }
  }

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const st = { trigger: track.current, start: 'top 85%', once: true }
        gsap.fromTo(q('[data-room-slide]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: 0.08, clearProps: 'clipPath', scrollTrigger: st })
        gsap.fromTo(q('[data-room-slide] img'), { scale: 1.25 }, { scale: 1, duration: 2, ease: 'expo.out', stagger: 0.08, clearProps: 'transform', scrollTrigger: st })
        gsap.fromTo(q('[data-room-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: root.current, start: 'top 85%', once: true } })
      })
    },
    { scope: root },
  )

  const slideClass = 'relative h-[56svh] max-h-[680px] min-h-[320px] max-w-[85vw] shrink-0 snap-start overflow-hidden md:h-[64vh]'

  return (
    <section ref={root} className="py-16 md:py-24">
      {/* Title row */}
      <div className="px-5 md:px-10">
        <div className="flex items-end justify-between gap-6 pb-6 max-md:flex-col max-md:items-start max-md:gap-2">
          <div className="flex items-start gap-4 md:gap-8">
            <span className="label mt-2 shrink-0 text-brass md:mt-4">({pad(number)})</span>
            <SplitReveal as="h3" className="font-display text-5xl in-[:lang(ka)]:max-md:text-[11vw] italic leading-[1.05] text-cream md:text-7xl">
              {title}
            </SplitReveal>
          </div>
          <span className="label shrink-0 pb-2 text-parchment/80">
            {pad(all.length)} {labels.photos}
          </span>
        </div>
        <span data-room-rule className="block h-px origin-left bg-umber" />
      </div>

      {/* Carousel */}
      <div
        ref={track}
        data-lenis-prevent-horizontal
        data-cursor={labels.drag}
        className="mt-10 flex cursor-grab snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 select-none [scrollbar-width:none] active:cursor-grabbing md:scroll-px-10 md:gap-6 md:px-10 [&::-webkit-scrollbar]:hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {carousel.map((img, i) => (
          <button
            key={img.url + i}
            data-room-slide
            onClick={() => setOpen(i)}
            data-cursor={labels.view}
            aria-label={`${title} — ${i + 1} / ${all.length}`}
            className={`group shadow-[0_24px_40px_-18px_rgb(24_18_16/0.55)] ${slideClass} ${shapes[i % shapes.length]}`}
          >
            <Image
              src={img.url}
              alt={img.alt ?? ''}
              fill
              draggable={false}
              sizes="(min-width: 768px) 50vw, 85vw"
              quality={65}
              className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
            />
            <span className="label absolute bottom-3 left-3 text-cream mix-blend-difference">{pad(i + 1)}</span>
          </button>
        ))}

        {more.length > 0 && (
          <button
            data-room-slide
            onClick={() => setOpen(carousel.length)}
            data-cursor="→"
            className={`group ${slideClass} aspect-[4/5] border border-brass/50 bg-espresso text-left`}
          >
            {/* faint preview of the next photo */}
            <Image
              src={more[0].url}
              alt=""
              fill
              draggable={false}
              sizes="(min-width: 768px) 35vw, 85vw"
              quality={65}
              className="object-cover opacity-15 grayscale transition-[opacity,transform] duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.04] group-hover:opacity-30"
            />
            <span className="absolute inset-0 flex flex-col justify-between p-6 md:p-10">
              <span className="label text-brass">
                +{pad(more.length)} {labels.more}
              </span>
              <span className="font-display text-4xl italic leading-[1.1] text-cream md:text-6xl">{labels.seeAll}</span>
              <Magnetic className="self-start">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-brass text-2xl text-brass transition-colors duration-500 group-hover:bg-brass group-hover:text-ink md:h-20 md:w-20">
                  →
                </span>
              </Magnetic>
            </span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="mt-8 flex items-center gap-5 px-5 md:gap-8 md:px-10">
        <div className="flex gap-2">
          <button
            onClick={() => scrollToSlide(current - 1)}
            disabled={current === 0}
            aria-label={labels.prev}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-umber text-cream transition-colors hover:border-brass hover:text-brass disabled:opacity-30 disabled:hover:border-umber disabled:hover:text-cream md:h-12 md:w-12"
          >
            ←
          </button>
          <button
            onClick={() => scrollToSlide(current + 1)}
            disabled={current >= slideCount - 1}
            aria-label={labels.next}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-umber text-cream transition-colors hover:border-brass hover:text-brass disabled:opacity-30 disabled:hover:border-umber disabled:hover:text-cream md:h-12 md:w-12"
          >
            →
          </button>
        </div>
        <span className="label tabular-nums text-parchment/85">
          <span className="text-cream">{pad(Math.min(current + 1, carousel.length))}</span> / {pad(carousel.length)}
        </span>
        <span className="relative h-px flex-1 bg-umber">
          <span ref={bar} className="absolute inset-0 origin-left bg-brass transition-transform duration-300" style={{ transform: 'scaleX(0.02)' }} />
        </span>
      </div>

      {open !== null && (
        <ImageViewer
          images={all}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          title={title}
          labels={{ close: labels.close, prev: labels.prev, next: labels.next }}
        />
      )}
    </section>
  )
}
