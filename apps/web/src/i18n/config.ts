export const locales = ['ka', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'ka'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

export const localeLabels: Record<Locale, string> = { ka: 'ქარ', en: 'Eng' }
