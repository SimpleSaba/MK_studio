import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import '@fontsource-variable/noto-serif-georgian'
import '@fontsource-variable/noto-sans-georgian'
import '@fontsource-variable/instrument-sans'
import '@fontsource/dm-mono/400.css'
import '../globals.css'

import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSettings } from '@/lib/strapi'
import { siteUrl } from '@/lib/site'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { TransitionProvider } from '@/components/motion/Transition'
import { Preloader } from '@/components/motion/Preloader'
import { Cursor } from '@/components/motion/Cursor'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = { themeColor: '#181210', colorScheme: 'dark' }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const s = await getSettings(locale)
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.seoTitle, template: `%s — ${s.siteName}` },
    description: s.seoDescription,
    openGraph: {
      siteName: s.siteName,
      type: 'website',
      locale: locale === 'ka' ? 'ka_GE' : 'en_US',
      images: s.ogImage ? [{ url: s.ogImage.url, width: s.ogImage.width, height: s.ogImage.height }] : undefined,
    },
    twitter: { card: 'summary_large_image' },
    alternates: { languages: { ka: '/ka', en: '/en', 'x-default': '/ka' } },
  }
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const settings = await getSettings(locale)

  return (
    <html lang={locale}>
      <body>
        <SmoothScroll>
          <TransitionProvider>
            <a
              href="#main"
              className="label fixed left-4 top-4 z-[75] -translate-y-24 bg-cream px-5 py-3 text-ink focus:translate-y-0"
            >
              {dict.nav.skip}
            </a>
            <Preloader label={dict.common.loading} />
            <Header locale={locale} dict={dict} phone={settings.phone} email={settings.email} />
            <main id="main" tabIndex={-1} className="outline-none">{children}</main>
            <Footer locale={locale} dict={dict} settings={settings} />
            <Cursor />
          </TransitionProvider>
        </SmoothScroll>
        <div className="vignette" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  )
}
