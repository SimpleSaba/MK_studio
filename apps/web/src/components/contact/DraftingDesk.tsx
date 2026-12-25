'use client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { ProjectType } from '@/lib/types'
import { Magnetic } from '../motion/Extras'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../motion/gsap'
import { onIntroReady } from '../motion/intro'
import { useLenis } from '../motion/SmoothScroll'
import { Drawing } from './Drawing'

type Status = 'idle' | 'sending' | 'sent' | 'error'

type Field = 'name' | 'contact' | 'message'
const FIELDS: Field[] = ['name', 'contact', 'message']

/** An email address, or a phone number with at least 6 digits */
function isReachable(value: string) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true
  return /^[\d\s()+.-]+$/.test(value) && value.replace(/\D/g, '').length >= 6
}

const TYPES: ProjectType[] = ['house', 'apartment', 'interior', 'commercial']
const AREA = { min: 40, max: 600, step: 10, start: 180 }
/** Message length at which every window is lit */
const FULL_LIGHT = 140

type Props = {
  locale: Locale
  dict: Dictionary['contact']
  types: Dictionary['types']
  /** Page heading, rendered above the first question */
  children: ReactNode
}

/**
 * The contact form as a drawing table: every answer changes the sheet next to it.
 * Type picks the building, area sizes it, the name signs it, and the message turns the lights on.
 */
export function DraftingDesk({ locale, dict, types, children }: Props) {
  const form = dict.form
  const [status, setStatus] = useState<Status>('idle')
  const [type, setType] = useState<ProjectType | null>(null)
  const [area, setArea] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})

  // Links from project pages preselect the building type: /contact?type=apartment
  useEffect(() => {
    const wanted = TYPES.find((t) => t === new URLSearchParams(window.location.search).get('type'))
    if (wanted) setType(wanted)
  }, [])

  const lenis = useLenis()
  const scene = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const plot = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const stamp = useRef<HTMLDivElement>(null)

  const shownType = type ?? 'house'
  const shownArea = area ?? AREA.start
  const sent = status === 'sent'
  const light = sent ? 1 : Math.min(message.trim().length / FULL_LIGHT, 1)

  // The sheet lands on the desk, then leans gently toward the pointer.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.set(scene.current, { opacity: 0 })
        return onIntroReady(() => {
          gsap.fromTo(scene.current, { opacity: 0, y: 140, rotate: 5 }, { opacity: 1, y: 0, rotate: 0, duration: 1.5 })
        })
      })
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        gsap.set(sheet.current, { transformPerspective: 1400 })
        const rx = gsap.quickTo(sheet.current, 'rotationX', { duration: 1.2, ease: 'power3' })
        const ry = gsap.quickTo(sheet.current, 'rotationY', { duration: 1.2, ease: 'power3' })
        const move = (e: PointerEvent) => {
          rx((0.5 - e.clientY / window.innerHeight) * 7)
          ry((e.clientX / window.innerWidth - 0.5) * 9)
        }
        window.addEventListener('pointermove', move)
        return () => window.removeEventListener('pointermove', move)
      })
    },
    { scope: scene },
  )

  // A pen plotter runs across the sheet and draws the chosen building.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const vars = { duration: 1.7, ease: 'power2.inOut', delay: type ? 0 : 0.5 }
        gsap.set(plot.current, { clipPath: 'inset(0% 100% 0% 0%)' })
        return onIntroReady(() => {
          gsap.fromTo(plot.current, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...vars })
          gsap.fromTo(head.current, { xPercent: 0, opacity: 1 }, { xPercent: 100, ...vars })
          gsap.to(head.current, { opacity: 0, duration: 0.3, delay: vars.delay + 1.6 })
        })
      })
    },
    { dependencies: [type], revertOnUpdate: true },
  )

  // Sent: the stamp slams down on the drawing.
  useGSAP(
    () => {
      if (!sent) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.timeline({ delay: 1 })
          .fromTo(stamp.current, { opacity: 0, scale: 2.6, rotate: 8 }, { opacity: 1, scale: 1, rotate: -11, duration: 0.4, ease: 'power4.in' })
          .fromTo(scene.current, { y: 9 }, { y: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.3)' })
      })
    },
    { dependencies: [sent] },
  )

  useEffect(() => {
    if (!sent) return
    // The form just collapsed: wait for the browser to settle its scroll position, or it cancels ours
    const id = setTimeout(() => {
      ScrollTrigger.refresh()
      if (!scene.current) return
      if (lenis) lenis.scrollTo(scene.current, { offset: -110, force: true })
      else scene.current.scrollIntoView({ block: 'center' })
    }, 120)
    return () => clearTimeout(id)
  }, [sent, lenis])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const el = e.currentTarget
    const data = Object.fromEntries(new FormData(el))
    const text = (f: Field) => String(data[f] ?? '').trim()
    const found: typeof errors = {}
    if (!text('name')) found.name = form.nameError
    if (!isReachable(text('contact'))) found.contact = form.contactError
    if (!text('message')) found.message = form.messageError
    setErrors(found)
    const first = FIELDS.find((f) => found[f])
    if (first) {
      const input = el.querySelector<HTMLElement>(`[name="${first}"]`)
      input?.focus({ preventScroll: true })
      // Middle of the screen, so the message under the field is visible too
      if (input && lenis) lenis.scrollTo(input, { offset: -window.innerHeight / 2.5, force: true })
      else input?.scrollIntoView({ block: 'center' })
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Area is only sent if the visitor really moved the slider
        body: JSON.stringify({ ...data, area }),
      })
      if (!res.ok) throw new Error()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  // The message goes away as soon as the visitor starts fixing the field
  const clear = (f: Field) => errors[f] && setErrors((prev) => ({ ...prev, [f]: undefined }))
  const invalid = (f: Field) => ({ 'aria-invalid': !!errors[f], 'aria-describedby': errors[f] ? `${f}-error` : undefined })
  const problem = (f: Field) =>
    errors[f] && <p id={`${f}-error`} className="mt-3 text-alert"><span aria-hidden="true">↑ </span>{errors[f]}</p>

  const field = 'peer w-full border-b border-line bg-transparent pb-3 pt-9 font-display text-2xl text-cream outline-none transition-colors focus:border-brass aria-[invalid=true]:border-alert aria-[invalid=true]:shadow-[0_1px_0_var(--color-alert)]'
  // Georgian capitals are wide: tighter tracking keeps the longest label on one line on phones
  const label = 'label pointer-events-none absolute left-0 top-0 text-cream transition-colors peer-focus:text-brass-light in-[:lang(ka)]:max-sm:tracking-[0.04em]'
  const question = 'label mb-5 text-cream'

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-16 gap-y-12 md:[--label-size:0.9375rem] lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div className="lg:col-span-5">
        {children}
        {!sent && (
          <>
            <fieldset className="mt-12">
              <legend className={question}><span className="text-brass-light">01</span> — {form.type}</legend>
              <div className="grid grid-cols-2 border-l border-t border-line">
                {TYPES.map((t) => (
                  <label key={t} data-cursor="·" className="group relative cursor-pointer overflow-hidden border-b border-r border-line px-3 py-5 md:px-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brass">
                    <input type="radio" name="projectType" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
                    <span className="absolute inset-0 bg-brass transition-[clip-path] duration-700 ease-expo [clip-path:inset(100%_0%_0%_0%)] group-has-[:checked]:[clip-path:inset(0%_0%_0%_0%)] motion-reduce:transition-none" />
                    <span className="relative block font-display text-xl text-cream in-[:lang(ka)]:max-sm:text-[4.8vw] transition-colors duration-300 group-has-[:checked]:text-ink sm:text-2xl lg:max-xl:in-[:lang(ka)]:text-xl xl:text-3xl">{types[t]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-10">
              <div className="flex items-end justify-between gap-4">
                <label htmlFor="area" className="label text-cream"><span className="text-brass-light">02</span> — {form.area}</label>
                <output htmlFor="area" className={`shrink-0 whitespace-nowrap font-display text-4xl tabular-nums transition-colors ${area ? 'text-cream' : 'text-cream/65'}`}>
                  {shownArea}{shownArea === AREA.max && '+'} <span className="text-xl">{form.sqm}</span>
                </output>
              </div>
              <input
                id="area" type="range" min={AREA.min} max={AREA.max} step={AREA.step} value={shownArea} data-cursor="·"
                aria-valuetext={`${shownArea} ${form.sqm}`}
                onChange={(e) => setArea(Number(e.target.value))}
                className="range mt-3"
              />
            </div>
          </>
        )}
      </div>

      {/* The sheet */}
      <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <div ref={scene} className="lg:sticky lg:top-24">
          <div ref={sheet} data-on-mat className="relative bg-cream p-2.5 text-ink shadow-[0_40px_90px_-20px_rgb(0_0_0/0.5)] md:p-4">
            <div className="border border-ink/70">
              <div className="flex justify-between border-b border-ink/30 px-3 py-2 md:px-4">
                <span className="label" lang="en">MK Studio</span>
                <span className="label">{form.sheet}</span>
              </div>
              <div className="relative overflow-hidden bg-[linear-gradient(rgb(24_18_16/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(24_18_16/0.07)_1px,transparent_1px)] bg-[size:20px_20px] py-3">
                <div ref={plot}>
                  <Drawing type={shownType} area={shownArea} light={light} name={name} unit={form.metre} />
                </div>
                <div ref={head} className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 w-0.5 bg-oxblood" />
                  <span className="absolute left-0 top-1/2 h-8 w-4 -translate-x-1/2 bg-oxblood" />
                </div>
              </div>
              {/* Title block */}
              <dl className="grid grid-cols-3 divide-x divide-ink/30 border-t border-ink/70">
                {[
                  { k: form.client, v: name.trim() || '—' },
                  { k: form.project, v: type ? types[type] : '—' },
                  { k: form.size, v: area ? `${area}${area === AREA.max ? '+' : ''} ${form.sqm}` : '—' },
                ].map((c) => (
                  <div key={c.k} className="min-w-0 px-3 py-2.5 md:px-4">
                    <dt className="label text-ink/65 [--label-size:0.72rem]">{c.k}</dt>
                    <dd className="mt-1 truncate font-display text-lg italic leading-normal md:text-2xl">{c.v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {sent && (
              <div ref={stamp} aria-hidden="true" className="absolute right-[8%] top-[16%] -rotate-[11deg] border-4 border-double border-oxblood bg-cream/80 px-6 py-3 text-center text-oxblood">
                <span className="block font-display text-3xl font-bold uppercase leading-tight md:text-5xl">{form.stamp}</span>
                <span className="label" lang="en">MK Studio · Tbilisi</span>
              </div>
            )}
          </div>
          <p className="relative mt-5 text-balance text-cream/90">{form.hint}</p>
        </div>
      </div>

      <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2" aria-live="polite">
        {sent ? (
          <p className="font-display text-3xl italic leading-snug text-brass-light md:text-4xl">{form.success}</p>
        ) : (
          <div className="space-y-10">
            <div>
              <label className="relative block">
                <input name="name" required maxLength={120} autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); clear('name') }} {...invalid('name')} className={field} />
                <span className={label}><span className="text-brass-light">03</span> — {form.name}</span>
              </label>
              {problem('name')}
            </div>
            <div>
              <label className="relative block">
                <input name="contact" required maxLength={200} autoComplete="email" onChange={() => clear('contact')} {...invalid('contact')} className={field} />
                <span className={label}><span className="text-brass-light">04</span> — {form.contact}</span>
              </label>
              {problem('contact')}
            </div>
            <div>
              <label className="relative block">
                <textarea
                  name="message" required maxLength={5000} rows={4} value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    clear('message')
                    // Keep the wheel for the field only when its text overflows; otherwise the page scrolls
                    e.target.toggleAttribute('data-lenis-prevent', e.target.scrollHeight > e.target.clientHeight + 1)
                  }}
                  {...invalid('message')}
                  className={`${field} resize-none`}
                />
                <span className={label}><span className="text-brass-light">05</span> — {form.message}</span>
              </label>
              {problem('message')}
            </div>
            {/* Honeypot: real people never see or fill this */}
            <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {/* The law asks for this before the details are sent. New tab, so a half-written message is not lost. */}
            <p className="text-cream/90">
              {form.privacy}{' '}
              <a href={`/${locale}/privacy`} target="_blank" className="underline underline-offset-4 hover:text-brass-light">{form.privacyLink} <span aria-hidden="true">↗</span></a>
            </p>
            <div className="flex items-center gap-8">
              <Magnetic strength={0.4}>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="label flex h-36 w-36 items-center justify-center rounded-full bg-brass p-4 text-center text-ink transition-colors hover:bg-cream disabled:opacity-60"
                >
                  {status === 'sending' ? form.sending : form.submit}
                </button>
              </Magnetic>
              {status === 'error' && <p className="text-alert">{form.error}</p>}
            </div>
          </div>
        )}
      </div>
    </form>
  )
}
