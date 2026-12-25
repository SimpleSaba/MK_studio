'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import type { Media } from '@/lib/types'
import { RevealImage } from '../motion/Reveal'

/** Loaded when a photo is opened */
const ImageViewer = dynamic(() => import('./ImageViewer').then((m) => m.ImageViewer), { ssr: false })

type Props = { images: Media[]; label: string; viewLabel: string; viewerLabels: { close: string; prev: string; next: string } }

/** Editorial gallery: alternating full, offset and paired images. Click any image to open the viewer. */
export function Gallery({ images, label, viewLabel, viewerLabels }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  if (!images.length) return null

  const layout = (i: number) =>
    [
      'md:col-span-12 aspect-[16/9]',
      'md:col-span-5 md:col-start-2 aspect-[4/5]',
      'md:col-span-5 md:col-start-8 md:mt-48 aspect-[4/5]',
      'md:col-span-8 md:col-start-3 aspect-[3/2]',
    ][i % 4]

  return (
    <section className="px-5 py-24 md:px-10">
      <p className="label mb-12 text-brass">{label} — {String(images.length).padStart(2, '0')}</p>
      <div className="grid gap-6 md:grid-cols-12 md:gap-y-16">
        {images.map((img, i) => (
          <button key={img.url + i} onClick={() => setOpen(i)} className={`group relative block w-full text-left ${layout(i)}`} data-cursor={viewLabel} aria-label={img.alt ?? `${label} ${i + 1}`}>
            <RevealImage media={img} sizes="(min-width: 768px) 70vw, 100vw" className="absolute inset-0" direction={i % 2 ? 'right' : 'up'} parallax={12} />
            <span className="label absolute bottom-3 left-3 text-cream mix-blend-difference">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      {open !== null && <ImageViewer images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={label} labels={viewerLabels} />}
    </section>
  )
}
