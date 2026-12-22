'use client'
import { useEffect, useRef, useState } from 'react'
import type { Service } from '@/lib/types'
import { SplitReveal } from '../motion/Reveal'
import { ServiceDrawing } from '../services/ServiceDrawing'

type Props = { title: string; services: Service[]; unit: string }

const two = (n: number) => String(n).padStart(2, '0')

/** Drafting paper with a title block, like the sheet on the contact page */
function Paper({ title, index, total, children }: { title: string; index: number; total: number; children: React.ReactNode }) {
  return (
    <div className="relative bg-cream p-2.5 text-ink shadow-[22px_34px_60px_-14px_rgb(0_0_0/0.75)] md:p-4">
      {/* The paper is lit by the same street lamp, stronger on the window side */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(100deg,#ffedcb,#f1d0a0_45%,#b3916f)] mix-blend-multiply" />
      <div className="border border-ink/70">
        <div className="flex justify-between gap-4 border-b border-ink/30 px-3 py-2 md:px-4">
          <span className="label" lang="en">MK Studio</span>
          <span className="label">{two(index + 1)} / {two(total)}</span>
        </div>
        <div className="relative overflow-hidden bg-[linear-gradient(rgb(24_18_16/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(24_18_16/0.07)_1px,transparent_1px)] bg-[size:20px_20px]">{children}</div>
        <p className="truncate border-t border-ink/70 px-3 py-2.5 font-display text-xl italic md:px-4 md:text-2xl">{title}</p>
      </div>
    </div>
  )
}

/**
 * "What we do" as a drawing board. On desktop the sheet stays in place while the services scroll past,
 * and each one draws its own sketch over the last. On phones every service carries its own sheet.
 */
export function Services({ title, services, unit }: Props) {
  const root = useRef<HTMLElement>(null)
  const [{ active, prev }, setView] = useState({ active: 0, prev: 0 })

  // The service that crosses the middle of the screen is the active one
  useEffect(() => {
    const items = [...root.current!.querySelectorAll('[data-service]')]
    const io = new IntersectionObserver(
      () => {
        // Measured, not taken from the entries: a fast scroll can jump over a service
        const middle = window.innerHeight / 2
        const i = Math.max(0, items.findLastIndex((el) => el.getBoundingClientRect().top <= middle))
        setView((v) => (v.active === i ? v : { active: i, prev: v.active }))
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  if (!services.length) return null

  return (
    <section ref={root} className="relative px-5 py-24 md:px-10 md:py-32">
      <div className="mb-14 flex items-start gap-4 md:gap-8 lg:mb-10">
        <span className="label mt-2 shrink-0 text-parchment md:mt-4">(02)</span>
        <SplitReveal as="h2" className="font-display text-6xl italic text-cream in-[:lang(ka)]:max-md:text-[13vw] md:text-8xl">
          {title}
        </SplitReveal>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12">
        <div className="space-y-20 lg:col-span-5 lg:space-y-0">
          {services.map((s, i) => (
            <article
              key={s.title}
              data-service
              className={`transition-opacity duration-700 lg:flex lg:min-h-[58svh] lg:flex-col lg:justify-center ${i === active ? '' : 'lg:opacity-55'}`}
            >
              <div className="mb-8 -rotate-1 lg:hidden">
                <Paper title={s.title} index={i} total={services.length}><ServiceDrawing title={s.title} unit={unit} /></Paper>
              </div>
              <p className="font-display text-3xl italic text-[#f0b265] md:text-4xl">/{two(i + 1)}</p>
              <h3 className="mt-3 font-display text-4xl leading-tight text-cream md:text-6xl in-[:lang(ka)]:lg:text-[3.6vw]">{s.title}</h3>
              <p className="mt-4 max-w-md text-lg text-cream">{s.text}</p>
            </article>
          ))}
        </div>

        <div className="hidden lg:col-span-7 lg:block" aria-hidden="true">
          <div className="sticky top-[max(5rem,calc(50svh-19rem))] rotate-[1.2deg]">
            <Paper title={services[active].title} index={active} total={services.length}>
              {/* The last sketch stays below while the new one is drawn over it */}
              <div className="bg-cream"><ServiceDrawing title={services[prev].title} unit={unit} /></div>
              <div key={active} className="absolute inset-0 bg-cream motion-safe:animate-[plot_1.3s_var(--ease-film)]">
                <div className="absolute inset-0 bg-[linear-gradient(rgb(24_18_16/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(24_18_16/0.07)_1px,transparent_1px)] bg-[size:20px_20px]" />
                <div className="relative"><ServiceDrawing title={services[active].title} unit={unit} /></div>
              </div>
              {/* The pen */}
              <div key={`pen-${active}`} className="pointer-events-none absolute inset-0 translate-x-[103%] motion-safe:animate-[plot-pen_1.3s_var(--ease-film)]">
                <span className="absolute inset-y-0 left-0 w-0.5 bg-oxblood" />
                <span className="absolute left-0 top-1/2 h-8 w-4 -translate-x-1/2 bg-oxblood" />
              </div>
            </Paper>
          </div>
        </div>
      </div>
    </section>
  )
}
