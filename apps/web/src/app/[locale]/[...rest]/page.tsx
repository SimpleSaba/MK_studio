import { notFound } from 'next/navigation'

// Any unknown path under /ka or /en shows the localized 404 page.
export default function CatchAll() {
  notFound()
}
