import Image from 'next/image'
import type { Person } from '@/lib/types'

type Props = {
  person: Person
  sizes: string
  className?: string
  /** Size of the initials that stand in for a missing photo */
  initialsClassName?: string
  imageClassName?: string
  preload?: boolean
}

/** Photo in a thin brass frame. Without a photo it shows the person's initials. */
export function Portrait({ person, sizes, className = '', initialsClassName = 'text-7xl', imageClassName = '', preload }: Props) {
  return (
    <div data-transition-image className={`relative overflow-hidden bg-umber ${className}`}>
      {person.photo ? (
        <Image src={person.photo.url} alt={person.photo.alt || person.name} fill sizes={sizes} preload={preload} className={`object-cover ${imageClassName}`} />
      ) : (
        <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center font-display italic text-brass/80 ${initialsClassName}`}>
          {person.name.split(/\s+/).map((w) => w[0]).join('')}
        </span>
      )}
      <span className="pointer-events-none absolute inset-3 border border-brass/30" />
    </div>
  )
}
