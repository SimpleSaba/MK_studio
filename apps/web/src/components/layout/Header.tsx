'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { localeLabels, locales, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { gsap, useGSAP } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'
import { TLink } from '../motion/Transition'
import { Logo } from '../Logo'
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

type Props = { locale: Locale; dict: Dictionary; phone: string; email: string }

export function Header({ locale, dict, phone, email }: Props) {
  const pathname = usePathname()
  const lenis = useLenis()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const hidden = useRef(false)

  const links = [
    { href: `/${locale}/projects`, label: dict.nav.projects },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ]
  // The founders' profiles are opened from the Studio page, so they belong to it in the menu
  const isCurrent = (href: string) => pathname.startsWith(href) || (href.endsWith('/about') && pathname.startsWith(`/${locale}/people/`))
  const switchTo = (l: Locale) => pathname.replace(/^\/(ka|en)(?=\/|$)/, `/${l}`)

  // Hide the bar while scrolling down, show it when scrolling up.
  useEffect(() => {
    if (!lenis) return
    const onScroll = ({ scroll, direction }: { scroll: number; direction: number }) => {
      const hide = direction === 1 && scroll > 160
      if (hide === hidden.current) return
      hidden.current = hide
      gsap.to(bar.current, { yPercent: hide ? -110 : 0, duration: 0.7, ease: 'expo.out' })
    }
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [lenis])

  // Keyboard focus inside a hidden bar brings it back
  const reveal = () => {
    if (!hidden.current) return
    hidden.current = false
    gsap.to(bar.current, { yPercent: 0, duration: 0.4, ease: 'expo.out' })
  }

  // Dark background once the page is scrolled, so the menu is readable on any photo or colour.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  // Open menu: Escape closes it, the page behind can't be focused,
  // and growing to desktop width closes it (the page would stay locked otherwise).
  useEffect(() => {
    if (!open) return
    const behind = document.querySelectorAll<HTMLElement>('main, footer')
    behind.forEach((el) => (el.inert = true))
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setOpen(false)
    window.addEventListener('keydown', key)
    desktop.addEventListener('change', close)
    return () => {
      behind.forEach((el) => (el.inert = false))
      window.removeEventListener('keydown', key)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  // A link to the current page doesn't change the route, so close the menu by hand
  const closeIfHere = (href: string) => pathname === href && setOpen(false)

  // Keep the project filter (?type=) when the language changes
  const keepQuery = (e: MouseEvent<HTMLAnchorElement>, l: Locale) => {
    e.currentTarget.href = switchTo(l) + window.location.search
  }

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
      <header ref={bar} onFocus={reveal} className="fixed inset-x-0 top-0 z-50 [--label-size:0.8rem] md:[--label-size:0.875rem]">
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-b border-brass/25 bg-ink/95 transition-opacity duration-500 ${scrolled && !open ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="relative flex items-center justify-between px-5 py-5 md:px-10 min-[1400px]:grid min-[1400px]:grid-cols-[1fr_auto_1fr] min-[1400px]:gap-6">
          <TLink href={`/${locale}`} onClick={() => closeIfHere(`/${locale}`)} className="-my-1.5 justify-self-start py-1.5 text-cream transition-colors duration-500 hover:text-brass-light" aria-label="MK Studio">
            <Logo className="h-8 w-auto md:h-10" />
          </TLink>
          <div className="hidden min-[1400px]:block">
            <Clock label={dict.common.localTime} />
          </div>
          <nav className="-my-0.5 hidden items-center gap-8 justify-self-end md:flex">
            {links.map((l) => (
              <Magnetic key={l.href}>
                <TLink
                  href={l.href}
                  aria-current={isCurrent(l.href) ? 'page' : undefined}
                  className={`label relative inline-flex min-h-11 items-center ${
                    l.href.endsWith('/contact')
                      ? 'rounded-full border border-brass px-5 py-2 text-cream transition-colors hover:bg-brass hover:text-ink aria-[current]:bg-brass aria-[current]:text-ink'
                      : 'py-2 text-cream transition-opacity after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-brass-light after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current]:after:scale-x-100'
                  }`}
                >
                  {l.label}
                </TLink>
              </Magnetic>
            ))}
            <span className="-my-1 -mr-2 flex">
              {locales.map((l) => (
                <a key={l} href={switchTo(l)} hrefLang={l} onClick={(e) => keepQuery(e, l)} aria-current={l === locale ? 'true' : undefined} className={`label inline-flex min-h-11 items-center px-2 transition-colors ${l === locale ? 'text-cream' : 'text-cream/70 hover:text-cream'}`}>
                  {localeLabels[l]}
                </a>
              ))}
            </span>
          </nav>
          <button ref={toggle} className="label -my-1 -mr-3 min-h-11 px-3 text-cream md:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu">
            {open ? dict.nav.close : dict.nav.menu}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} id="mobile-menu" className="invisible fixed inset-0 z-40 flex flex-col justify-between gap-10 overflow-y-auto plaster-dark px-6 pb-10 pt-28 md:hidden">
        <nav className="flex flex-col gap-2">
          {links.map((l, i) => (
            <span key={l.href} className="-mb-2 overflow-hidden pb-2">
              <TLink data-menu-link href={l.href} onClick={() => closeIfHere(l.href)} aria-current={isCurrent(l.href) ? 'page' : undefined} className="flex items-baseline gap-4 font-display text-6xl in-[:lang(ka)]:max-md:text-[13vw] text-cream aria-[current]:italic aria-[current]:text-brass-light">
                <span className="label not-italic text-brass-light">0{i + 1}</span>
                {l.label}
              </TLink>
            </span>
          ))}
        </nav>
        <div>
          <div className="mb-6 flex flex-col items-start border-t border-cream/20 pt-4 text-lg text-cream">
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="inline-flex min-h-11 items-center">{phone}</a>
            <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center">{email}</a>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-y-2">
            <Clock label={dict.common.localTime} />
            <span className="-mr-3 flex max-[359px]:-ml-3">
              {locales.map((l) => (
                <a key={l} href={switchTo(l)} hrefLang={l} onClick={(e) => keepQuery(e, l)} aria-current={l === locale ? 'true' : undefined} className={`label inline-flex min-h-11 items-center px-3 ${l === locale ? 'text-cream' : 'text-cream/70'}`}>
                  {localeLabels[l]}
                </a>
              ))}
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
