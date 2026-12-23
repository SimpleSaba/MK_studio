'use client'
import { useEffect, useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { SiteSettings } from '@/lib/types'
import { FadeUp } from '../motion/Extras'
import { SplitReveal } from '../motion/Reveal'
import { SocialIcon } from '../SocialIcon'

const button =
  'label inline-flex min-h-12 items-center justify-center px-6 py-3 text-center transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass-light'

/** Text on the site can't be selected, so contacts get a real copy button. */
function CopyButton({ value, dict }: { value: string; dict: Dictionary['contact'] }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])
  return (
    <>
      <button
        type="button"
        aria-label={`${dict.copy}: ${value}`}
        onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true), () => {})}
        className={`${button} border ${copied ? 'border-brass text-brass-light' : 'border-parchment/60 text-parchment hover:border-cream hover:text-cream'}`}
      >
        {/* Both words share one grid cell, so the button keeps its width */}
        <span className="grid" aria-hidden="true">
          <span className={`col-start-1 row-start-1 transition-opacity ${copied ? 'opacity-0' : ''}`}>{dict.copy}</span>
          <span className={`col-start-1 row-start-1 transition-opacity ${copied ? '' : 'opacity-0'}`}>✓ {dict.copied}</span>
        </span>
      </button>
      <span role="status" className="sr-only">{copied ? dict.copied : ''}</span>
    </>
  )
}

/** Direct contacts: one card per channel, with its actions right under the value. */
export function ContactCards({ settings: s, dict }: { settings: SiteSettings; dict: Dictionary['contact'] }) {
  const cards = [
    { label: dict.phone, value: s.phone, href: `tel:${s.phone.replace(/\s/g, '')}`, action: dict.call, note: `${dict.hours}: ${s.hours}` },
    { label: dict.email, value: s.email, href: `mailto:${s.email}`, action: dict.writeEmail, note: dict.emailNote },
  ]

  return (
    <section className="mt-28 px-5 pb-24 md:mt-40 md:px-10 md:pb-32">
      <SplitReveal as="h2" className="mb-10 font-display text-3xl leading-tight text-cream md:mb-14 md:text-5xl">
        {dict.directTitle}
      </SplitReveal>

      <FadeUp className="grid gap-5 md:grid-cols-2 md:gap-6">
        {cards.map((c) => (
          <div key={c.label} data-on-mat className="flex min-w-0 flex-col border border-brass/30 bg-umber p-6 md:p-8 lg:p-10">
            <h3 className="label text-brass">{c.label}</h3>
            <p className="mt-4 font-display text-2xl leading-snug text-cream [overflow-wrap:anywhere] lg:text-4xl">{c.value}</p>
            <p className="mb-8 mt-2 text-parchment">{c.note}</p>
            <div className="mt-auto flex flex-wrap gap-3 md:max-lg:flex-col">
              <a href={c.href} className={`${button} bg-brass text-ink hover:bg-cream`}>{c.action}</a>
              <CopyButton value={c.value} dict={dict} />
            </div>
          </div>
        ))}
      </FadeUp>

      {s.social.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-1">
          <span className="label text-brass">{dict.social}</span>
          {s.social.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="label inline-flex min-h-11 items-center gap-2.5 text-parchment transition-colors hover:text-brass-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass-light"
            >
              <SocialIcon link={l} />
              <span>{l.label} <span aria-hidden="true">↗</span></span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
