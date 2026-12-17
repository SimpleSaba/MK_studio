'use client'
/**
 * Tiny signal so page intros (hero text, etc.) wait for the preloader on the first visit,
 * and run immediately after client-side navigations.
 */
let ready = false
const listeners = new Set<() => void>()

export function markIntroReady() {
  if (ready) return
  ready = true
  listeners.forEach((fn) => fn())
  listeners.clear()
}

export function onIntroReady(fn: () => void) {
  if (ready) {
    fn()
    return () => {}
  }
  listeners.add(fn)
  return () => listeners.delete(fn)
}
