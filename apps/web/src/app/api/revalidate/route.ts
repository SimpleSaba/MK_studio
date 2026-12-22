import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { tags } from '@/lib/strapi'

/**
 * Strapi webhook target. In Strapi: Settings → Webhooks → Create
 *   URL:     https://<your-site>/api/revalidate
 *   Header:  x-revalidate-secret: <REVALIDATE_SECRET>
 *   Events:  Entry create, update, delete, publish, unpublish
 */
export async function POST(request: NextRequest) {
  if (!process.env.REVALIDATE_SECRET || request.headers.get('x-revalidate-secret') !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: 'Invalid secret' }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { model?: string; entry?: { slug?: string } }
  const revalidated: string[] = []
  const tag = (t: string) => {
    revalidateTag(t, 'max')
    revalidated.push(t)
  }

  switch (body.model) {
    case 'project':
      tag(tags.projects)
      if (body.entry?.slug) tag(tags.project(body.entry.slug))
      break
    case 'homepage':
      tag(tags.homepage)
      break
    case 'about':
      tag(tags.about)
      break
    case 'person':
      tag(tags.people)
      break
    case 'site-setting':
      tag(tags.settings)
      break
    default:
      // Unknown model (or a media change): refresh everything. Cheap for a site this size.
      Object.values(tags).forEach((t) => typeof t === 'string' && tag(t))
      revalidatePath('/', 'layout')
  }

  console.log('[revalidate]', body.model ?? 'unknown', revalidated)
  return NextResponse.json({ ok: true, revalidated })
}
