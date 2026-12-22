import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { SiteSettings } from '@/lib/types'
import { BackToTop } from './BackToTop'
import { TLink } from '../motion/Transition'
import { SplitReveal } from '../motion/Reveal'
import { SocialIcon } from '../SocialIcon'

export function Footer({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden bg-espresso px-5 pb-8 pt-24 md:px-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-5">
        <nav aria-label={dict.nav.pages}>
          <p className="label text-brass">{dict.nav.pages}</p>
          <div className="-mt-0.5 flex flex-col items-start">
            {[
              { href: `/${locale}/projects`, label: dict.nav.projects },
              { href: `/${locale}/about`, label: dict.nav.about },
              { href: `/${locale}/contact`, label: dict.nav.contact },
            ].map((l) => (
              <TLink key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-parchment hover:text-cream">
                {l.label}
              </TLink>
            ))}
          </div>
        </nav>
        <div className="space-y-2">
          <p className="label text-brass">{dict.contact.hours}</p>
          <p className="text-parchment">{settings.hours}</p>
        </div>
        <div className="space-y-2">
          <p className="label text-brass">{dict.contact.kicker}</p>
          <a href={`mailto:${settings.email}`} className="block text-parchment [overflow-wrap:anywhere] hover:text-cream">{settings.email}</a>
          <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="block text-parchment hover:text-cream">{settings.phone}</a>
        </div>
        <div>
          <p className="label text-brass">{dict.contact.social}</p>
          {/* 44px rows for touch; the small negative margin keeps the first line level with the other columns */}
          <div className="-mt-0.5 flex flex-col items-start">
            {settings.social.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-3 text-parchment hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass-light"
              >
                <SocialIcon link={s} />
                <span>{s.label} <span aria-hidden="true">↗</span></span>
              </a>
            ))}
          </div>
        </div>
        <div className="col-span-2 flex justify-end md:col-span-1">
          <BackToTop label={dict.common.backToTop} />
        </div>
      </div>

      <SplitReveal as="p" by="chars" className="mt-24 select-none whitespace-nowrap text-center font-display text-[16vw] leading-[0.8] tracking-tight text-cream/95" stagger={0.05}>
        <span lang="en">MK Studio</span>
      </SplitReveal>

      <div className="rule mt-8" />
      <div className="mt-6 flex flex-col justify-between gap-2 text-parchment/80 md:flex-row">
        <span className="label">© {new Date().getFullYear()} {settings.siteName} — {dict.footer.rights}</span>
        <TLink href={`/${locale}/contact`} className="label inline-flex min-h-11 items-center text-cream transition-colors hover:text-brass-light md:min-h-0">
          {dict.home.ctaKicker} <span aria-hidden="true" className="ml-2">→</span>
        </TLink>
      </div>
    </footer>
  )
}
