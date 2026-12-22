'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { localeLabels, locales, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { gsap, useGSAP } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'
import { TLink } from '../motion/Transition'
import { Magnetic } from '../motion/Extras'

function Clock({ label }: { label: string }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="label tabular-nums text-cream/80">
      {label} <span className="text-cream">{time || '--:--:--'}</span> GMT+4
    </span>
  )
}

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname()
  const lenis = useLenis()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  const links = [
    { href: `/${locale}/projects`, label: dict.nav.projects },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ]
  const switchTo = (l: Locale) => pathname.replace(/^\/(ka|en)(?=\/|$)/, `/${l}`)

  // Hide the bar while scrolling down, show it when scrolling up.
  useEffect(() => {
    if (!lenis) return
    let hidden = false
    const onScroll = ({ scroll, direction }: { scroll: number; direction: number }) => {
      const hide = direction === 1 && scroll > 160
      if (hide === hidden) return
      hidden = hide
      gsap.to(bar.current, { yPercent: hide ? -110 : 0, duration: 0.7, ease: 'expo.out' })
    }
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [lenis])

  // Dark background once the page is scrolled, so the menu is readable on any photo or colour.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useGSAP(
    () => {
      if (!menu.current) return
      if (open) {
        lenis?.stop()
        gsap.timeline()
          .set(menu.current, { visibility: 'visible' })
          .fromTo(menu.current, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 1, ease: 'expo.inOut' })
          .from('[data-menu-link]', { yPercent: 120, stagger: 0.07, duration: 1 }, 0.35)
      } else {
        lenis?.start()
        gsap.to(menu.current, { clipPath: 'circle(0% at 100% 0%)', duration: 0.7, ease: 'expo.inOut', onComplete: () => gsap.set(menu.current, { visibility: 'hidden' }) })
      }
    },
    { dependencies: [open], scope: menu },
  )

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-50 [--label-size:0.8rem] md:[--label-size:0.875rem]">
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-b border-brass/25 bg-ink/95 transition-opacity duration-500 ${scrolled && !open ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="relative flex items-center justify-between px-5 py-5 md:px-10">
          <TLink href={`/${locale}`} className="whitespace-nowrap font-display text-[1.75rem] italic md:text-3xl tracking-tight text-cream" aria-label="MK Studio">
            MK <span className="not-italic">Studio</span>
          </TLink>
          <div className="hidden lg:block">
            <Clock label={dict.common.localTime} />
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <Magnetic key={l.href}>
                <TLink
                  href={l.href}
                  aria-current={pathname.startsWith(l.href) ? 'page' : undefined}
                  className={`label relative block ${
                    l.href.endsWith('/contact')
                      ? 'rounded-full border border-brass px-5 py-2 text-cream transition-colors hover:bg-brass hover:text-ink aria-[current]:bg-brass aria-[current]:text-ink'
                      : 'py-2 text-cream transition-opacity after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-brass-light after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current]:after:scale-x-100'
                  }`}
                >
                  {l.label}
                </TLink>
              </Magnetic>
            ))}
            <span className="flex gap-2">
              {locales.map((l) => (
                <a key={l} href={switchTo(l)} hrefLang={l} className={`label ${l === locale ? 'text-cream' : 'text-cream/60 hover:text-cream'}`}>
                  {localeLabels[l]}
                </a>
              ))}
            </span>
          </nav>
          <button className="label text-cream md:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            {open ? dict.nav.close : dict.nav.menu}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} className="invisible fixed inset-0 z-40 flex flex-col justify-between bg-oxblood px-6 pb-10 pt-28 md:hidden">
        <nav className="flex flex-col gap-2">
          {links.map((l, i) => (
            <span key={l.href} className="-mb-2 overflow-hidden pb-2">
              <TLink data-menu-link href={l.href} className="flex items-baseline gap-4 font-display text-6xl in-[:lang(ka)]:max-md:text-[13vw] text-cream">
                <span className="label text-brass-light">0{i + 1}</span>
                {l.label}
              </TLink>
            </span>
          ))}
        </nav>
        <div className="flex items-end justify-between">
          <Clock label={dict.common.localTime} />
          <span className="flex gap-3">
            {locales.map((l) => (
              <a key={l} href={switchTo(l)} className={`label ${l === locale ? 'text-cream' : 'text-cream/50'}`}>
                {localeLabels[l]}
              </a>
            ))}
          </span>
        </div>
      </div>
    </>
  )
}
