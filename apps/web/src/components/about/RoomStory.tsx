'use client'
import { useRef, useState, type ReactNode } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Step } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP, type ScrollTrigger } from '../motion/gsap'
import { useSteppedScroll } from './useSteppedScroll'

type Props = { title: string; steps: Step[]; dict: Dictionary['about'] }

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/* ---------- The room, drawn on a 1600 × 900 sheet. The floor line is at y = 730. ----------
   Every object is drawn twice: in pencil (c = false) and in its materials (c = true). */

type Obj = { c: boolean }
const fill = (c: boolean, colour: string) => (c ? colour : 'none')

const BOOKS = ['#62331f', '#3e322c', '#8d9079', '#eee7de', '#a5562f', '#bfa68f']

function Shelf({ c }: Obj) {
  return (
    <g>
      <rect x={790} y={330} width={170} height={400} fill={fill(c, '#7d5738')} />
      <rect x={800} y={340} width={150} height={380} fill={fill(c, '#5c3e28')} />
      {[430, 530, 630].map((y) => <rect key={y} x={800} y={y} width={150} height={8} fill={fill(c, '#7d5738')} />)}
      {/* Books, one row on three of the shelves */}
      {[430, 530, 720].map((floor, row) =>
        range(row === 1 ? 5 : 7).map((i) => {
          const h = 46 + ((i * 17 + row * 11) % 27)
          return <rect key={`${row}-${i}`} x={806 + i * 14 + row * 3} y={floor - h} width={12} height={h} fill={fill(c, BOOKS[(i * 2 + row + (i > 2 ? 1 : 0)) % BOOKS.length])} />
        }),
      )}
      {/* Bowl and vase */}
      <path d="M838 604H912Q906 630 886 630H864Q844 630 838 604Z" fill={fill(c, '#eee7de')} />
      <path d="M904 530Q890 506 906 488V472H920V488Q936 506 922 530Z" fill={fill(c, '#a5562f')} />
    </g>
  )
}

function Window({ c }: Obj) {
  return (
    <g>
      <path d="M1284 608V300A116 116 0 0 1 1516 300V608Z" fill={fill(c, '#7d5738')} />
      <path d="M1300 600V300A100 100 0 0 1 1500 300V600Z" fill={fill(c, '#ecd9b6')} />
      <g clipPath="url(#story-arch)">
        <circle cx={1356} cy={372} r={30} fill={fill(c, '#f6ead0')} />
        <path d="M1290 486L1350 420L1398 470L1452 396L1510 462V610H1290Z" fill={fill(c, '#a9a88f')} />
        <path d="M1290 540Q1350 496 1410 530T1510 516V610H1290Z" fill={fill(c, '#6b725c')} />
      </g>
      <path d="M1400 200V600M1300 330H1500M1300 465H1500" strokeWidth={c ? 6 : undefined} stroke={c ? '#7d5738' : undefined} />
      <rect x={1268} y={600} width={264} height={12} fill={fill(c, '#8f6644')} />
    </g>
  )
}

function Chair({ c }: Obj) {
  return (
    <g>
      <path d="M1076 698L1068 730M1224 698L1232 730" strokeWidth={c ? 7 : undefined} stroke={c ? '#3e322c' : undefined} />
      <path d="M1080 650V545Q1080 505 1120 505H1180Q1220 505 1220 545V650Z" fill={fill(c, '#a5562f')} />
      <rect x={1086} y={652} width={128} height={48} fill={fill(c, '#8b4526')} />
      <rect x={1090} y={618} width={120} height={38} rx={12} fill={fill(c, '#b4633a')} />
      <rect x={1050} y={586} width={42} height={114} rx={18} fill={fill(c, '#984d2b')} />
      <rect x={1208} y={586} width={42} height={114} rx={18} fill={fill(c, '#984d2b')} />
      <path d="M1150 516V610" strokeWidth={1.2} />
      <path d="M1112 612L1122 562L1172 572L1164 618Z" fill={fill(c, '#eee7de')} />
    </g>
  )
}

function Lamp({ c }: Obj) {
  return (
    <g>
      <path d="M1010 724V410Q1010 336 1062 336T1110 372" strokeWidth={c ? 5 : undefined} stroke={c ? '#b08a52' : undefined} />
      <ellipse cx={1010} cy={726} rx={34} ry={6} fill={fill(c, '#b08a52')} />
      <path d="M1086 372H1134L1162 426H1058Z" fill={fill(c, '#eee7de')} />
    </g>
  )
}

function Small({ c }: Obj) {
  return (
    <g>
      {/* Rug */}
      <path d="M980 764H1330L1384 812H926Z" fill={fill(c, '#cdb79c')} />
      <path d="M1000 772H1312L1346 804H964Z" fill={fill(c, '#7a3d24')} />
      {/* Side table and cup */}
      <path d="M1290 648V728M1272 730H1308" strokeWidth={c ? 5 : undefined} stroke={c ? '#3e322c' : undefined} />
      <rect x={1260} y={640} width={60} height={8} fill={fill(c, '#7d5738')} />
      <path d="M1276 640V624H1298V640ZM1298 628Q1308 632 1298 637" fill={fill(c, '#eee7de')} />
      {/* Plant */}
      {[-62, -36, -12, 14, 38, 64].map((r, i) => (
        <path key={r} d="M1450 676Q1428 628 1450 576Q1472 628 1450 676Z" transform={`rotate(${r} 1450 676)`} fill={fill(c, i % 2 ? '#6b725c' : '#565d48')} />
      ))}
      <path d="M1420 672H1480L1472 730H1428Z" fill={fill(c, '#b9785a')} />
    </g>
  )
}

const OBJECTS = [Shelf, Window, Chair, Lamp, Small]

/** Clear of the text: on wide screens the drawing sits on the right, on upright ones at the bottom */
function Sheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 h-[52svh] w-[92.44svh] max-w-none overflow-visible landscape:right-0 landscape:h-[100svh] landscape:w-[177.78svh] portrait:left-1/2 portrait:-translate-x-[72%] motion-reduce:!h-full motion-reduce:!w-auto ${className}`}
    >
      {children}
    </svg>
  )
}

function StepButton({ label, onClick, off, up }: { label: string; onClick: () => void; off?: boolean; up?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off || undefined}
      onClick={() => !off && onClick()}
      className="grid size-11 place-items-center rounded-full border border-brass bg-umber text-cream transition-[color,background-color,opacity] duration-300 hover:bg-cream hover:text-ink aria-disabled:pointer-events-none aria-disabled:opacity-40 landscape:md:size-13"
    >
      <svg viewBox="0 0 24 24" className={`size-5 ${up ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4V20M5.5 13.5L12 20L18.5 13.5" />
      </svg>
    </button>
  )
}

function SkipButton({ label, onClick, className }: { label: string; onClick: () => void; className: string }) {
  return (
    <button type="button" onClick={onClick} className={`label min-h-11 rounded-full border border-brass bg-umber px-4 text-cream transition-colors duration-300 hover:bg-cream hover:text-ink ${className}`}>
      {label}
    </button>
  )
}

/**
 * "Approach" as one room that gets built while you scroll: the client's words on an empty wall,
 * a pencil drawing, the materials, and at the end the evening, when the lamp is switched on.
 * Without motion it shows the steps as a list and the finished room below.
 */
export function RoomStory({ title, steps, dict: { wishes, materials, nextStep, prevStep, skip: skipLabel } }: Props) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const { go, skip } = useSteppedScroll(stage, trigger, steps.length)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const total = steps.length
        // The room has four stages; `at` spreads them over any number of steps from Strapi
        const at = (stage: number) => (stage / 4) * total
        const span = (stages: number) => (stages / 4) * total
        const hidden = { left: 'inset(-5% 105% -5% -5%)', bottom: 'inset(105% -5% -5% -5%)' }
        const shown = 'inset(-5% -5% -5% -5%)'

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.3,
            onUpdate: (self) => setActive(Math.min(total - 1, Math.floor(self.progress * total))),
          },
        })
        trigger.current = tl.scrollTrigger!
        q('[data-step]').forEach((el, i) => {
          if (i > 0) tl.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' }, i + 0.04)
          if (i < total - 1) tl.to(el, { opacity: 0, y: -40, duration: 0.14, ease: 'power2.in' }, i + 0.88)
        })

        // I. The client's words
        tl.fromTo(q('[data-wish]'), { opacity: 0 }, { opacity: 1, duration: span(0.15), stagger: span(0.13) }, at(0.04))
          .to(q('[data-wish]'), { opacity: 0, duration: span(0.2), stagger: span(0.06) }, at(0.95))
          // II. Pencil
          .fromTo(q('[data-guides]'), { opacity: 0 }, { opacity: 1, duration: span(0.2) }, at(0.98))
          .fromTo(q('[data-line]'), { clipPath: hidden.left }, { clipPath: shown, duration: span(0.38), stagger: span(0.1) }, at(1.02))
          // III. Paint and materials
          .fromTo(q('[data-paint]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: span(0.4), ease: 'power1.inOut' }, at(1.96))
          .fromTo(q('[data-floor]'), { opacity: 0 }, { opacity: 1, duration: span(0.25) }, at(2.1))
          .fromTo(q('[data-colour]'), { clipPath: hidden.bottom }, { clipPath: shown, duration: span(0.3), stagger: span(0.09) }, at(2.15))
          .to(q('[data-guides]'), { opacity: 0, duration: span(0.2) }, at(2.2))
          .fromTo(q('[data-material]'), { opacity: 0 }, { opacity: 1, duration: span(0.12), stagger: span(0.08) }, at(2.5))
          .to(q('[data-material]'), { opacity: 0, duration: span(0.1) }, at(2.92))
          // IV. Evening falls, then somebody switches on the lamp
          .fromTo(q('[data-dusk]'), { opacity: 0 }, { opacity: 1, duration: span(0.3) }, at(2.88))
          .fromTo(q('[data-night]'), { opacity: 0 }, { opacity: 1, duration: span(0.3) }, at(2.88))
          .fromTo(q('[data-title-light]'), { opacity: 0 }, { opacity: 1, duration: span(0.2) }, at(2.92))
          .to(q('[data-dusk]'), { opacity: 0, duration: span(0.05) }, at(3.42))
          .fromTo(q('[data-lit]'), { opacity: 0 }, { opacity: 1, duration: span(0.05) }, at(3.42))
          .to({}, { duration: 0.01 }, total - 0.01)
        return () => { trigger.current = null }
      })
    },
    { scope: root, dependencies: [steps.length], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="relative" style={{ ['--steps' as string]: steps.length + 1 }}>
      <div className="motion-safe:h-[calc(var(--steps)*95svh)]">
        {/* The plaster is on the screen-high part, so its texture is not stretched over the whole scroll */}
        <div ref={stage} className="plaster overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-[100svh]">
          {/* Reduced motion: a normal box under the text (order-2). Otherwise it fills the screen. */}
          <div className="flex flex-col motion-safe:contents">
            <div className="relative order-2 overflow-hidden motion-safe:absolute motion-safe:inset-0 motion-reduce:portrait:h-[52svh] motion-reduce:landscape:h-[70svh]">
              <div data-paint className="absolute inset-0 bg-[#aaa891]" />

              <Sheet>
                <defs>
                  <clipPath id="story-arch"><path d="M1300 600V300A100 100 0 0 1 1500 300V600Z" /></clipPath>
                </defs>
                {/* Floor, wide enough for every screen */}
                <g data-floor>
                  <rect x={-3000} y={730} width={7000} height={400} fill="#8a6848" />
                  <rect x={-3000} y={712} width={7000} height={18} fill="#c2bfa9" />
                  <path d="M-3000 764H4000M-3000 812H4000M-3000 872H4000" stroke="#5c3e28" strokeWidth={1.5} opacity={0.6} />
                </g>
                {/* Construction lines, left a little too long, as on a real sketch */}
                <g data-guides className="stroke-ink motion-reduce:hidden" fill="none" strokeWidth={1.2}>
                  <path d="M-3000 730H4000" strokeWidth={2} />
                  <path d="M740 330H1560M740 505H1560M1284 130V760M1516 130V760M960 290V760M790 290V760M1400 130V640" strokeDasharray="10 7" opacity={0.4} />
                  <path d="M1284 156H1516M1276 164L1292 148M1508 164L1524 148M790 300H960M782 308L798 292M952 308L968 292" opacity={0.8} />
                </g>
                <g className="stroke-ink motion-reduce:hidden" fill="none" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
                  {OBJECTS.map((O, i) => <g key={i} data-line><O c={false} /></g>)}
                </g>
                <g className="stroke-ink" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" fill="none">
                  {/* The rug and small things go first: the chair stands on them */}
                  {[Small, Shelf, Window, Chair, Lamp].map((O, i) => <g key={i} data-colour><O c /></g>)}
                </g>
                {/* Outside it gets dark too, and the sun becomes the moon */}
                <g data-night>
                  <path d="M1300 600V300A100 100 0 0 1 1500 300V600Z" fill="#1c2430" opacity={0.9} />
                  <circle cx={1356} cy={372} r={30} fill="#f6ead0" />
                  <path d="M1400 200V600M1300 330H1500M1300 465H1500" stroke="#7d5738" strokeWidth={6} />
                </g>
                {/* What the things are made of */}
                <g className="fill-ink font-mono motion-reduce:hidden portrait:hidden" fontSize={19} letterSpacing={1.2}>
                  {[
                    { text: materials.oak, x: 800, y: 296, line: 'M806 304V350' },
                    { text: materials.brass, x: 1000, y: 296, line: 'M1040 304V338' },
                    { text: materials.linen, x: 1150, y: 462, line: 'M1156 470V524' },
                  ].map((m) => (
                    <g key={m.text} data-material>
                      <text x={m.x} y={m.y}>{m.text}</text>
                      <path d={m.line} className="stroke-ink" strokeWidth={1.5} />
                    </g>
                  ))}
                </g>
              </Sheet>

              <div data-dusk className="absolute inset-0 bg-[#120d0b]/85 motion-reduce:hidden" />

              {/* The lamp is on: dark everywhere except around it */}
              <Sheet>
                <defs>
                  <radialGradient id="story-dark" gradientUnits="userSpaceOnUse" cx={1110} cy={560} r={700}>
                    <stop offset="0" stopColor="#120d0b" stopOpacity={0} />
                    <stop offset="0.3" stopColor="#120d0b" stopOpacity={0.22} />
                    <stop offset="0.7" stopColor="#120d0b" stopOpacity={0.72} />
                    <stop offset="1" stopColor="#120d0b" stopOpacity={0.85} />
                  </radialGradient>
                  <radialGradient id="story-glow" gradientUnits="userSpaceOnUse" cx={1110} cy={450} r={420}>
                    <stop offset="0" stopColor="#ffc46b" stopOpacity={0.7} />
                    <stop offset="0.35" stopColor="#f5a742" stopOpacity={0.3} />
                    <stop offset="1" stopColor="#f5a742" stopOpacity={0} />
                  </radialGradient>
                </defs>
                <g data-lit>
                  <rect x={-3000} y={-3000} width={7000} height={5000} fill="url(#story-dark)" />
                  <circle cx={1110} cy={450} r={420} fill="url(#story-glow)" />
                  <path d="M1086 372H1134L1162 426H1058Z" fill="#ffe9bd" />
                </g>
              </Sheet>

              {/* What the client says, on the empty wall */}
              <Sheet className="motion-reduce:hidden">
                <g className="fill-umber font-display italic" fontSize={40}>
                  <text data-wish x={1520} y={250} textAnchor="end">{wishes[0]}</text>
                  <text data-wish x={790} y={375}>{wishes[1]}</text>
                  <text data-wish x={1520} y={500} textAnchor="end">{wishes[2]}</text>
                  <text data-wish x={790} y={625}>{wishes[3]}</text>
                </g>
              </Sheet>
            </div>

            <div className="relative order-1 px-5 pb-16 pt-20 motion-safe:h-full md:px-10 landscape:pt-24 [@media(max-height:500px)]:!pt-14">
              <div className="relative font-display text-5xl italic md:text-7xl landscape:xl:text-8xl [@media(max-height:500px)]:!text-3xl">
                <h2 className="text-umber">{title}</h2>
                {/* The same title for the dark: the two cross-fade */}
                <span data-title-light aria-hidden="true" className="absolute inset-0 text-cream motion-reduce:hidden">{title}</span>
              </div>
              <ol className="relative mt-6 md:mt-10 landscape:w-[26vw] landscape:max-w-md landscape:md:mt-[9svh] landscape:xl:w-[30vw] [@media(max-height:500px)]:!mt-4 motion-reduce:!w-auto motion-reduce:!max-w-none motion-reduce:grid motion-reduce:gap-10 motion-reduce:md:grid-cols-2">
                {steps.map((s, i) => {
                  const last = i === steps.length - 1
                  return (
                    <li key={s.title} data-step className={`motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-0 ${last ? 'text-cream motion-reduce:text-ink' : 'text-ink'}`}>
                      <div className="flex items-baseline gap-4 landscape:md:block">
                        <span aria-hidden="true" className={`font-display text-4xl italic md:text-5xl [@media(max-height:500px)]:!text-2xl ${last ? 'text-brass-light motion-reduce:text-oxblood' : 'text-oxblood'}`}>{roman[i]}</span>
                        <h3 className="font-display text-3xl landscape:md:mt-6 lg:text-4xl [@media(max-height:500px)]:!mt-1 [@media(max-height:500px)]:!text-2xl">{s.title}</h3>
                      </div>
                      {/* Keeps "3D-ში" on one line */}
                      <p className="mt-3 max-w-md md:text-lg [@media(max-height:500px)]:!text-sm">{s.text.replace(/(\d\w*)-(?=\S)/g, '$1-\u2060')}</p>
                    </li>
                  )
                })}
              </ol>
              {/* Next to the title on upright screens, on the floor under the text on wide ones */}
              <div className="absolute right-5 top-[5.4rem] flex items-center gap-2 motion-reduce:hidden md:right-10 landscape:bottom-[4svh] landscape:left-5 landscape:right-auto landscape:top-auto landscape:gap-3 landscape:md:left-10">
                <StepButton label={prevStep} onClick={() => go(-1)} off={active === 0} up />
                <StepButton label={nextStep} onClick={() => go(1)} />
                <span aria-hidden="true" className="label ml-2 hidden rounded-full bg-umber px-3 py-1.5 text-cream landscape:md:block">{active + 1} / {steps.length}</span>
                <SkipButton label={skipLabel} onClick={skip} className="portrait:hidden" />
              </div>
              <SkipButton label={skipLabel} onClick={skip} className="absolute bottom-3 right-5 motion-reduce:hidden md:right-10 landscape:hidden" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
