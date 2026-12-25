import { NextResponse, type NextRequest } from 'next/server'

const MAX = { name: 120, contact: 200, message: 5000 }
const PROJECT_TYPES = ['house', 'apartment', 'interior', 'commercial']

/**
 * Contact form endpoint. Sends the message with Resend when RESEND_API_KEY is set,
 * otherwise just logs it in development.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return NextResponse.json({ ok: false }, { status: 400 })

  // Honeypot filled → silently accept, it's a bot.
  if (typeof body.company === 'string' && body.company.trim()) return NextResponse.json({ ok: true })

  const name = String(body.name ?? '').trim().slice(0, MAX.name)
  const contact = String(body.contact ?? '').trim().slice(0, MAX.contact)
  const message = String(body.message ?? '').trim().slice(0, MAX.message)
  if (!name || !contact || !message) return NextResponse.json({ ok: false, error: 'Missing fields' }, { status: 400 })

  // Optional answers from the drawing sheet
  const projectType = PROJECT_TYPES.find((t) => t === body.projectType) ?? 'not specified'
  const area = typeof body.area === 'number' && body.area >= 40 && body.area <= 600 ? `about ${body.area}${body.area === 600 ? '+' : ''} m²` : 'not specified'

  const key = process.env.RESEND_API_KEY
  if (!key) {
    // Live without email set up: say so, instead of losing the message and leaving private details in the logs
    if (process.env.NODE_ENV === 'production') {
      console.error('[contact] RESEND_API_KEY is not set, message not sent')
      return NextResponse.json({ ok: false }, { status: 503 })
    }
    console.log('[contact] (no RESEND_API_KEY set)', { name, contact, projectType, area, message })
    return NextResponse.json({ ok: true })
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL,
      reply_to: contact.includes('@') ? contact : undefined,
      subject: `New enquiry from ${name}`,
      text: `Name: ${name}\nContact: ${contact}\nProject type: ${projectType}\nArea: ${area}\n\n${message}`,
    }),
  })
  if (!res.ok) {
    console.error('[contact] Resend error', res.status)
    return NextResponse.json({ ok: false }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
