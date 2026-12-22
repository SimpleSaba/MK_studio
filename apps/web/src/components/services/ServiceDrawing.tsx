import type { ReactNode } from 'react'
import { Drawing } from '../contact/Drawing'

/** Picks the sketch from the service title (both languages), so reordering services in Strapi is safe. */
const KINDS = [
  { kind: 'interior', test: /inter|ინტერ/i },
  { kind: 'renovation', test: /renov|restor|რენოვ|რესტავრ|რემონტ/i },
  { kind: 'landscape', test: /landsc|garden|ლანდშ|ბაღ/i },
  { kind: 'architecture', test: /./ },
] as const

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

function Sheet({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 60 600 335" className="block h-auto w-full stroke-ink" fill="none" strokeWidth={1.2} strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const Ground = () => (
  <>
    <path d="M16 350H584" strokeWidth={2.2} />
    <path d={range(47).map((i) => `M${24 + i * 12} 350l-7 8`).join('')} strokeWidth={0.6} opacity={0.6} />
  </>
)

/** A dining room in one-point perspective */
function Interior() {
  const vx = 300
  const vy = 205
  return (
    <Sheet>
      {/* Floorboards run to the vanishing point */}
      <path d={range(15).map((i) => { const x = -190 + i * 70; const t = (268 - vy) / (385 - vy); return `M${x} 385L${vx + (x - vx) * t} 268` }).join('')} strokeWidth={0.5} opacity={0.5} />
      <rect x={150} y={118} width={300} height={150} className="fill-cream" />
      <path d="M150 118L24 70M450 118L576 70M150 268L24 385M450 268L576 385" />
      {/* Window with curtains */}
      <rect x={215} y={136} width={170} height={132} className="fill-brass" fillOpacity={0.25} />
      <path d="M300 136V268M215 200H385" strokeWidth={0.8} />
      <path d={range(6).map((i) => `M${187 + i * 7} 128Q${183 + i * 7} 200 ${187 + i * 7} 268M${378 + i * 7} 128Q${382 + i * 7} 200 ${378 + i * 7} 268`).join('')} strokeWidth={0.7} />
      <path d="M178 128H422" strokeWidth={2} />
      {/* Pendant lamps */}
      {[222, 300, 378].map((x) => (
        <g key={x}>
          <path d={`M${x} 84V148`} strokeWidth={0.8} />
          <path d={`M${x - 20} 160Q${x} 136 ${x + 20} 160Q${x} 178 ${x - 20} 160Z`} className="fill-oxblood" />
        </g>
      ))}
      {/* Picture on the side wall, floor lamp */}
      <path d="M58 142L112 154V212L58 218Z" className="fill-cream" />
      <path d="M70 205L84 178L94 194L102 184" strokeWidth={0.8} />
      <path d="M496 192V334M478 338L496 326L514 338" strokeWidth={1.6} />
      <path d="M474 192L482 154H510L518 192Z" className="fill-brass" fillOpacity={0.55} />
      {/* Table, chairs and vase */}
      {[190, 262, 338, 410].map((x) => <path key={x} d={`M${x - 17} 292V254Q${x} 242 ${x + 17} 254V292`} className="fill-cream" />)}
      <rect x={140} y={284} width={320} height={9} className="fill-ink" />
      <path d="M176 293L160 364M424 293L440 364" strokeWidth={3} />
      <path d="M291 284Q284 266 295 256H305Q316 266 309 284Z" className="fill-oxblood" />
      <path d="M300 256Q296 236 284 226M300 256Q301 234 302 220M300 256Q306 238 318 228" strokeWidth={0.8} />
      <path d="M150 346H450M172 346V372M428 346V372" strokeWidth={2.4} />
      <rect x={150} y={335} width={300} height={11} rx={5} className="fill-oxblood" />
    </Sheet>
  )
}

/** An old Tbilisi house with a carved balcony: scaffolding on one side, finished on the other */
function Renovation() {
  return (
    <Sheet>
      <path d="M0 262L70 214L130 240L190 190L262 214M430 200L500 172L600 240" strokeWidth={0.7} opacity={0.3} />
      <rect x={130} y={128} width={330} height={222} className="fill-cream" />
      <path d="M116 128L150 92H440L474 128Z" className="fill-ink" />
      <rect x={392} y={76} width={22} height={24} className="fill-cream" />
      {/* Old brick showing through */}
      <g strokeWidth={0.6} opacity={0.7}>
        <path d={range(5).map((r) => `M${138 + (r % 2) * 6} ${250 + r * 9}H${186 - (r % 2) * 8}${range(4).map((c) => `M${146 + c * 12 + (r % 2) * 6} ${250 + r * 9}v9`).join('')}`).join('')} />
        <path d={range(4).map((r) => `M${142 + (r % 2) * 6} ${140 + r * 9}H${176 - (r % 2) * 6}${range(3).map((c) => `M${148 + c * 12 + (r % 2) * 6} ${140 + r * 9}v9`).join('')}`).join('')} />
      </g>
      {/* Ground floor: arched windows and door */}
      {[204, 372].map((x) => <path key={x} d={`M${x} 334V288Q${x + 23} 262 ${x + 46} 288V334ZM${x + 23} 275V334M${x} 304H${x + 46}`} className="fill-brass" fillOpacity={0.3} />)}
      <path d="M284 350V284Q311 254 338 284V350Z" className="fill-oxblood" />
      <path d="M311 270V350" stroke="var(--color-cream)" strokeWidth={0.8} />
      {/* First floor doors behind the balcony */}
      {[222, 288, 354].map((x) => <path key={x} d={`M${x} 236V168H${x + 42}V236M${x + 21} 168V236`} strokeWidth={0.9} />)}
      {/* The balcony */}
      <rect x={196} y={236} width={236} height={7} className="fill-ink" />
      <path d="M206 243L220 258M422 243L408 258M314 243V256" strokeWidth={2} />
      <path d={range(6).map((i) => `M${200 + i * 45.6} 150V236`).join('')} strokeWidth={2.2} />
      <path d={range(5).map((i) => `M${200 + i * 45.6} 168Q${204 + i * 45.6} 152 ${222.8 + i * 45.6} 152Q${241.6 + i * 45.6} 152 ${245.6 + i * 45.6} 168`).join('')} className="stroke-oxblood" strokeWidth={1.6} />
      <path d="M196 150H432M196 208H432" strokeWidth={1.8} />
      <path d={range(29).map((i) => `M${202 + i * 8} 208l4 14l-4 14l-4 -14z`).join('')} strokeWidth={0.7} />
      {/* Scaffolding */}
      <g className="stroke-oxblood" strokeWidth={1.1}>
        <path d="M62 350V112M116 350V112M54 190H124M54 270H124M62 350L116 270M62 270L116 190M62 190L116 112" />
        <path d="M54 186H124M54 266H124" strokeWidth={2.4} />
      </g>
      <circle cx={88} cy={236} r={4.5} className="fill-ink" />
      <path d="M81 243H95L93 266H83ZM95 246L112 238" className="fill-ink" />
      {/* Vine on the finished side */}
      <path d="M452 350Q440 300 454 262Q466 224 450 190" className="stroke-oxblood" strokeWidth={0.9} />
      {range(9).map((i) => <circle key={i} cx={449 + (i % 2 ? 9 : -5)} cy={336 - i * 17} r={7} className="fill-sage" fillOpacity={0.4} strokeWidth={0.6} />)}
      <Ground />
    </Sheet>
  )
}

/** A terraced garden in section: pergola, pool and planted steps */
function Landscape() {
  const tree = (x: number, y: number, h: number) => (
    <g key={`${x}`} strokeWidth={0.8}>
      <path d={`M${x} ${y}V${y - h * 0.8}M${x} ${y - h * 0.4}l${h * 0.14} ${-h * 0.18}M${x} ${y - h * 0.5}l${-h * 0.13} ${-h * 0.18}`} />
      <circle cx={x} cy={y - h * 0.68} r={h * 0.33} className="fill-sage" fillOpacity={0.35} />
      <circle cx={x + h * 0.07} cy={y - h * 0.62} r={h * 0.2} />
    </g>
  )
  const cypress = (x: number, y: number, h: number) => <path key={`c${x}`} d={`M${x} ${y}Q${x - h * 0.17} ${y - h * 0.4} ${x} ${y - h}Q${x + h * 0.17} ${y - h * 0.4} ${x} ${y}ZM${x} ${y}V${y - h * 0.8}`} className="fill-sage" fillOpacity={0.5} strokeWidth={0.8} />
  return (
    <Sheet>
      <circle cx={452} cy={118} r={26} className="fill-brass stroke-oxblood" fillOpacity={0.35} strokeWidth={0.8} />
      <path d="M0 226L78 170L132 196L214 126L286 178L344 146L430 206L508 166L600 214" strokeWidth={0.7} opacity={0.35} />
      {cypress(44, 214, 96)}{cypress(68, 214, 78)}
      {tree(168, 214, 92)}{tree(556, 350, 112)}
      {/* The terraces, cut through the hill */}
      <path d="M16 214H200V258H352V304H470V350H584V385H16Z" className="fill-brass" fillOpacity={0.22} stroke="none" />
      <path d="M16 214H200V258H352V304H470V350H584" strokeWidth={2.4} />
      <path d={range(15).map((i) => `M${24 + i * 12} 214l-7 8`).join('') + range(12).map((i) => `M${212 + i * 12} 258l-7 8`).join('') + range(9).map((i) => `M${364 + i * 12} 304l-7 8`).join('') + range(9).map((i) => `M${482 + i * 12} 350l-7 8`).join('')} strokeWidth={0.6} opacity={0.6} />
      {/* Steps between the levels */}
      <path d="M200 225H211V236H222V247H233V258M352 315.500V304M352 304M470 315.500H481V327H492V338.500H503V350" strokeWidth={1.4} />
      {/* Pergola with a table */}
      <path d="M244 258V190M338 258V190" strokeWidth={2.4} />
      <path d="M232 190H350" className="stroke-oxblood" strokeWidth={4} />
      <path d={range(10).map((i) => `M${238 + i * 12} 184V190`).join('')} className="stroke-oxblood" strokeWidth={2.4} />
      <path d="M246 192q10 16 20 2q10 18 20 0q12 16 22 0q8 14 26 0" className="stroke-sage" strokeWidth={2} />
      <path d="M270 236H312M280 236V258M302 236V258" strokeWidth={1.8} />
      <circle cx={262} cy={226} r={4} className="fill-ink" />
      <path d="M257 232H267L268 247H275V258H271V251H258Z" className="fill-ink" strokeWidth={0.6} />
      {/* Pool */}
      <path d="M368 304V324H456V304" className="fill-sage" fillOpacity={0.4} />
      <path d="M374 309q8 -4 16 0t16 0t16 0t16 0t12 0" strokeWidth={0.8} />
      {/* Planting */}
      <path d={[20, 98, 112, 126].map((x) => `M${x} 214q-6 -14 -9 -17M${x} 214q0 -16 1 -22M${x} 214q6 -14 10 -16`).join('') + [512, 524].map((x) => `M${x} 350q-6 -14 -9 -17M${x} 350q0 -16 1 -22M${x} 350q6 -14 10 -16`).join('')} className="stroke-oxblood" strokeWidth={0.9} />
    </Sheet>
  )
}

export function ServiceDrawing({ title, unit }: { title: string; unit: string }) {
  const kind = KINDS.find((k) => k.test.test(title))?.kind ?? 'architecture'
  if (kind === 'interior') return <Interior />
  if (kind === 'renovation') return <Renovation />
  if (kind === 'landscape') return <Landscape />
  return <Drawing type="house" area={320} light={0.55} name="" unit={unit} />
}
