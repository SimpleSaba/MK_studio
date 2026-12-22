import 'server-only'
import type { Locale } from '@/i18n/config'
import { mockAbout, mockHomepage, mockProjects, mockSettings } from './mock-data'
import { mockPeople } from './mock-people'
import type { About, Achievement, Block, Homepage, Media, Person, Project, ProjectType, Room, RoomType, ServiceKey, SiteSettings } from './types'

const STRAPI_URL = process.env.STRAPI_URL?.replace(/\/$/, '')
const TOKEN = process.env.STRAPI_API_TOKEN

/** Cache tags. The /api/revalidate route invalidates these when Strapi content changes. */
export const tags = {
  projects: 'projects',
  project: (slug: string) => `project:${slug}`,
  homepage: 'homepage',
  about: 'about',
  people: 'people',
  settings: 'site-setting',
}

export const usingDemoContent = !STRAPI_URL

async function strapi<T>(path: string, params: Record<string, string>, cacheTags: string[]): Promise<T | null> {
  if (!STRAPI_URL) return null
  const url = new URL(`${STRAPI_URL}/api/${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  try {
    const res = await fetch(url, {
      headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : undefined,
      // Static by default; refreshed on demand by the webhook, and once a day as a safety net.
      next: { tags: cacheTags, revalidate: 86400 },
    })
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Strapi ${res.status} for ${url.pathname}`)
    const json = (await res.json()) as { data: T }
    return json.data
  } catch (error) {
    console.error('[strapi]', error)
    return null
  }
}

/* ---------- mapping from Strapi shapes ---------- */

type RawMedia = { url: string; width?: number | null; height?: number | null; alternativeText?: string | null } | null | undefined

function media(raw: RawMedia, fallbackAlt = ''): Media | null {
  if (!raw?.url) return null
  const url = raw.url.startsWith('http') ? raw.url : `${STRAPI_URL}${raw.url}`
  return { url, width: raw.width ?? 1600, height: raw.height ?? 1000, alt: raw.alternativeText || fallbackAlt }
}
const mediaList = (raw: RawMedia[] | null | undefined, alt: string) =>
  (raw ?? []).map((m, i) => media(m, `${alt} — ${i + 1}`)).filter((m): m is Media => !!m)

type RawProject = {
  slug: string
  title: string
  projectType: ProjectType
  location?: string | null
  year?: number | null
  area?: number | null
  services?: { service: ServiceKey }[] | null
  shortDescription?: string | null
  description?: Block[] | null
  coverImage?: RawMedia
  gallery?: RawMedia[] | null
  plans?: RawMedia[] | null
  rooms?: RawRoom[] | null
  featured?: boolean | null
  sortOrder?: number | null
  seo?: { metaTitle?: string | null; metaDescription?: string | null; ogImage?: RawMedia } | null
}

type RawRoom = {
  roomType: RoomType
  customTitleKa?: string | null
  customTitleEn?: string | null
  carouselImages?: RawMedia[] | null
  moreImages?: RawMedia[] | null
}

/** How many photos a room shows in its carousel. Extra carousel photos move to the viewer. */
export const CAROUSEL_SIZE = 5

function mapRoom(r: RawRoom, locale: Locale, projectTitle: string): Room {
  const title = (locale === 'ka' ? r.customTitleKa : r.customTitleEn)?.trim() || null
  const alt = `${projectTitle} — ${title ?? r.roomType.replace('_', ' ')}`
  const carousel = mediaList(r.carouselImages, alt)
  return {
    type: r.roomType,
    title,
    carousel: carousel.slice(0, CAROUSEL_SIZE),
    more: [...carousel.slice(CAROUSEL_SIZE), ...mediaList(r.moreImages, alt)],
  }
}

const PLACEHOLDER: Media = { url: '/images/projects/hero.jpg', width: 1600, height: 1040, alt: '' }

function mapProject(r: RawProject, locale: Locale): Project {
  return {
    slug: r.slug,
    title: r.title,
    projectType: r.projectType,
    location: r.location ?? '',
    year: r.year ?? null,
    area: r.area ?? null,
    services: (r.services ?? []).map((s) => s.service),
    shortDescription: r.shortDescription ?? '',
    description: r.description ?? [],
    cover: media(r.coverImage, r.title) ?? PLACEHOLDER,
    gallery: mediaList(r.gallery, r.title),
    plans: mediaList(r.plans, r.title),
    rooms: (r.rooms ?? []).map((room) => mapRoom(room, locale, r.title)).filter((room) => room.carousel.length > 0),
    featured: !!r.featured,
    sortOrder: r.sortOrder ?? 999,
    seo: r.seo ? { metaTitle: r.seo.metaTitle, metaDescription: r.seo.metaDescription, ogImage: media(r.seo.ogImage) } : null,
  }
}

const PROJECT_POPULATE = {
  'populate[coverImage]': 'true',
  'populate[gallery]': 'true',
  'populate[plans]': 'true',
  'populate[services]': 'true',
  'populate[seo][populate]': 'ogImage',
}

/** Rooms hold many images, so they are loaded only for the project page, not for lists. */
const ROOMS_POPULATE = {
  'populate[rooms][populate][carouselImages]': 'true',
  'populate[rooms][populate][moreImages]': 'true',
}

/* ---------- public API ---------- */

export async function getProjects(locale: Locale): Promise<Project[]> {
  const data = await strapi<RawProject[]>(
    'projects',
    { locale, sort: 'sortOrder:asc,year:desc', 'pagination[pageSize]': '200', ...PROJECT_POPULATE },
    [tags.projects],
  )
  if (!data) return mockProjects(locale)
  return data.map((r) => mapProject(r, locale)).sort((a, b) => a.sortOrder - b.sortOrder)
}

export async function getProject(locale: Locale, slug: string): Promise<Project | null> {
  if (!STRAPI_URL) return mockProjects(locale).find((p) => p.slug === slug) ?? null
  const data = await strapi<RawProject[]>(
    'projects',
    { locale, 'filters[slug][$eq]': slug, ...PROJECT_POPULATE, ...ROOMS_POPULATE },
    [tags.projects, tags.project(slug)],
  )
  return data?.[0] ? mapProject(data[0], locale) : null
}

export async function getHomepage(locale: Locale): Promise<Homepage> {
  const fallback = mockHomepage(locale)
  const r = await strapi<{
    heroTitle?: string; heroSubtitle?: string; heroImage?: RawMedia; statement?: string; roomImage?: RawMedia
    services?: { title: string; text: string }[]
  }>('homepage', { locale, 'populate[heroImage]': 'true', 'populate[roomImage]': 'true', 'populate[services]': 'true' }, [tags.homepage])
  if (!r) return fallback
  return {
    heroTitle: r.heroTitle || fallback.heroTitle,
    heroSubtitle: r.heroSubtitle || fallback.heroSubtitle,
    heroImage: media(r.heroImage, r.heroTitle) ?? fallback.heroImage,
    statement: r.statement || fallback.statement,
    roomImage: media(r.roomImage),
    services: r.services?.length ? r.services : fallback.services,
  }
}

export async function getAbout(locale: Locale): Promise<About> {
  const fallback = mockAbout(locale)
  const r = await strapi<{
    title?: string; lead?: string; story?: Block[]; image?: RawMedia
    approach?: { title: string; text: string }[]
  }>(
    'about',
    { locale, 'populate[image]': 'true', 'populate[approach]': 'true' },
    [tags.about],
  )
  if (!r) return fallback
  return {
    title: r.title || fallback.title,
    lead: r.lead || fallback.lead,
    story: r.story?.length ? r.story : fallback.story,
    image: media(r.image) ?? fallback.image,
    approach: r.approach?.length ? r.approach : fallback.approach,
  }
}

type RawPerson = Pick<Person, 'slug' | 'name'> &
  Partial<{ [K in 'role' | 'focus' | 'education' | 'languages' | 'quote' | 'joinedYear' | 'sortOrder' | 'bio']: Person[K] | null }> & {
    photo?: RawMedia
    achievements?: (Pick<Achievement, 'type' | 'year' | 'title'> & { organisation?: string | null; url?: string | null })[] | null
  }

function mapPerson(r: RawPerson): Person {
  return {
    slug: r.slug,
    name: r.name,
    role: r.role ?? '',
    photo: media(r.photo, r.name),
    joinedYear: r.joinedYear ?? null,
    focus: r.focus ?? '',
    education: r.education ?? '',
    languages: r.languages ?? '',
    quote: r.quote ?? '',
    bio: r.bio ?? [],
    achievements: (r.achievements ?? [])
      .map((a) => ({ type: a.type, year: a.year, title: a.title, organisation: a.organisation ?? '', url: a.url || null }))
      .sort((a, b) => b.year - a.year),
    sortOrder: r.sortOrder ?? 999,
  }
}

export async function getPeople(locale: Locale): Promise<Person[]> {
  const data = await strapi<RawPerson[]>(
    'people',
    { locale, sort: 'sortOrder:asc,name:asc', 'pagination[pageSize]': '100', 'populate[photo]': 'true', 'populate[achievements]': 'true' },
    [tags.people],
  )
  return data ? data.map(mapPerson) : mockPeople(locale)
}

/** The team is small, so one person is read from the (cached) full list. */
export async function getPerson(locale: Locale, slug: string): Promise<Person | null> {
  return (await getPeople(locale)).find((p) => p.slug === slug) ?? null
}

export async function getSettings(locale: Locale): Promise<SiteSettings> {
  const fallback = mockSettings(locale)
  const r = await strapi<Partial<Omit<SiteSettings, 'ogImage'>> & { ogImage?: RawMedia }>(
    'site-setting',
    { locale, 'populate[social]': 'true', 'populate[ogImage]': 'true' },
    [tags.settings],
  )
  if (!r) return fallback
  return {
    ...fallback,
    ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== '' && v !== undefined)),
    social: r.social?.length ? r.social : fallback.social,
    ogImage: media(r.ogImage) ?? fallback.ogImage,
  } as SiteSettings
}
