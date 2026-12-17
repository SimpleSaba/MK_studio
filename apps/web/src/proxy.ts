import { NextResponse, type NextRequest } from 'next/server'
import { defaultLocale, locales } from './i18n/config'

function preferredLocale(request: NextRequest) {
  const header = request.headers.get('accept-language') ?? ''
  const wantsEnglishFirst = /^\s*en\b/i.test(header) && !/\bka\b/i.test(header.split(',')[0] ?? '')
  return wantsEnglishFirst ? 'en' : defaultLocale
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (hasLocale) return

  const url = request.nextUrl.clone()
  url.pathname = `/${preferredLocale(request)}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Skip API routes, Next internals, and files with an extension (images, robots.txt, sitemap.xml…)
  matcher: ['/((?!api|_next|.*\\..*).*)'],
}
