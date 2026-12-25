import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { SiteSettings } from '@/lib/types'
import { BackToTop } from './BackToTop'
import { TLink } from '../motion/Transition'
import { Logo } from '../Logo'
import { SocialIcon } from '../SocialIcon'

export function Footer({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden plaster-dark px-5 pb-6 pt-14 md:px-10 md:pt-16">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1.3fr_1fr]">
        {/* Small on purpose: the big MK is already in the photos */}
        <div className="col-span-2 text-plaster md:col-span-4 lg:col-span-1">
          <Logo className="w-24" />
          <p lang="en" className="mt-4 whitespace-nowrap font-display text-xs uppercase tracking-[0.28em]">Architecture &amp; Design</p>
        </div>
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
        <div className="order-last col-span-2 md:order-none lg:col-span-1">
          <p className="label text-brass">{dict.contact.kicker}</p>
          <a href={`mailto:${settings.email}`} className="-mt-0.5 flex min-h-11 items-center text-parchment [overflow-wrap:anywhere] hover:text-cream">{settings.email}</a>
          <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex min-h-11 items-center text-parchment hover:text-cream">{settings.phone}</a>
          <p className="flex min-h-11 items-center text-parchment/80">{settings.hours}</p>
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
      </div>

      <div className="rule mt-10 md:mt-12" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 text-parchment/80">
        <span className="label">© {new Date().getFullYear()} {settings.siteName}<span className="max-md:hidden"> — {dict.footer.rights}</span></span>
        <div className="flex gap-6 max-md:order-last max-md:w-full">
          <TLink href={`/${locale}/privacy`} className="label inline-flex min-h-11 items-center hover:text-cream">{dict.footer.privacy}</TLink>
          <a href="/licenses.txt" target="_blank" className="label inline-flex min-h-11 items-center hover:text-cream">{dict.footer.licences}</a>
        </div>
        <BackToTop label={dict.common.backToTop} />
      </div>
    </footer>
  )
}
