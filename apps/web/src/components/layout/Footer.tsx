import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { SiteSettings } from '@/lib/types'
import { BackToTop } from './BackToTop'
import { SplitReveal } from '../motion/Reveal'

export function Footer({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden bg-espresso px-5 pb-8 pt-24 md:px-10">
      <div className="grid gap-12 md:grid-cols-4">
        <div className="space-y-2">
          <p className="label text-brass">{dict.contact.address}</p>
          <p className="text-parchment">{settings.address}</p>
          <p className="text-parchment/60">{settings.hours}</p>
        </div>
        <div className="space-y-2">
          <p className="label text-brass">{dict.contact.kicker}</p>
          <a href={`mailto:${settings.email}`} className="block text-parchment hover:text-cream">{settings.email}</a>
          <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="block text-parchment hover:text-cream">{settings.phone}</a>
        </div>
        <div className="space-y-2">
          <p className="label text-brass">{dict.contact.social}</p>
          {settings.social.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="block text-parchment hover:text-cream">
              {s.label} ↗
            </a>
          ))}
        </div>
        <div className="flex md:justify-end">
          <BackToTop label={dict.common.backToTop} />
        </div>
      </div>

      <SplitReveal as="p" by="chars" className="mt-24 select-none whitespace-nowrap text-center font-display text-[16vw] leading-[0.8] tracking-tight text-cream/95" stagger={0.05}>
        <span lang="en">MK Studio</span>
      </SplitReveal>

      <div className="rule mt-8" />
      <div className="mt-6 flex flex-col justify-between gap-2 text-parchment/50 md:flex-row">
        <span className="label">© {new Date().getFullYear()} {settings.siteName} — {dict.footer.rights}</span>
        <span className="label" lang={locale}>{dict.home.ctaKicker}</span>
      </div>
    </footer>
  )
}
