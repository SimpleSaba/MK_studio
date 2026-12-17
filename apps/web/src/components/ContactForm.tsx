'use client'
import { useState, type FormEvent } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import { Magnetic } from './motion/Extras'

type Status = 'idle' | 'sending' | 'sent' | 'error'

export function ContactForm({ dict }: { dict: Dictionary['contact']['form'] }) {
  const [status, setStatus] = useState<Status>('idle')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('sending')
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (!res.ok) throw new Error()
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const field = 'peer w-full border-b border-parchment/30 bg-transparent pb-3 pt-7 font-display text-2xl text-cream outline-none transition-colors focus:border-brass'
  const label = 'label pointer-events-none absolute left-0 top-0 text-parchment/60 transition-colors peer-focus:text-brass'

  if (status === 'sent') {
    return <p className="font-display text-3xl italic leading-snug text-brass-light md:text-4xl">{dict.success}</p>
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <label className="relative block">
        <input name="name" required autoComplete="name" className={field} />
        <span className={label}>{dict.name}</span>
      </label>
      <label className="relative block">
        <input name="contact" required autoComplete="email" className={field} />
        <span className={label}>{dict.contact}</span>
      </label>
      <label className="relative block">
        <textarea name="message" required rows={4} className={`${field} resize-none`} />
        <span className={label}>{dict.message}</span>
      </label>
      {/* Honeypot: real people never see or fill this */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex items-center gap-8">
        <Magnetic strength={0.4}>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="flex h-32 w-32 items-center justify-center rounded-full bg-brass p-4 text-center label text-ink transition-colors hover:bg-cream disabled:opacity-60"
          >
            {status === 'sending' ? dict.sending : dict.submit}
          </button>
        </Magnetic>
        {status === 'error' && <p className="text-parchment">{dict.error}</p>}
      </div>
    </form>
  )
}
