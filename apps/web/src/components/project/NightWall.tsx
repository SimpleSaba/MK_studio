'use client'
import { getImageProps } from 'next/image'
import { useEffect, useState } from 'react'
import { ShaderCanvas, type Rgb } from '../motion/ShaderCanvas'

const FRAGMENT = `
void main() {
  vec2 screen = gl_FragCoord.xy / uSize.y;
  float wide = uSize.x / uSize.y;
  // The wall hangs behind the pictures, so it moves a little slower
  vec2 wall = vec2(screen.x, 1. - screen.y + uTravel * .8);

  // Large stone slabs, every second row moved by half a slab
  vec2 slab = vec2(max(wide / 2.5, .56), .62);
  float row = floor(wall.y / slab.y);
  vec2 grid = vec2(wall.x / slab.x + .5 * mod(row, 2.) + .06, wall.y / slab.y);
  vec2 id = floor(grid);
  vec2 l = fract(grid);
  vec2 edge = min(l, 1. - l) * slab;
  vec2 dice = hash(id + uSeed);
  vec2 p = l * slab + dice * 9. + uSeed;
  float y = p.y + .05 * noise(p * vec2(1.7, 1.2));
  float layers = .6 * noise(vec2(p.x * .5, y * 9.)) + .4 * noise(vec2(p.x * .9 + 4., y * 27.));

  // The photos light the wall: one big pool from above, one from below, both drift while you scroll
  vec2 s = vec2(screen.x / wide, screen.y);
  float t = uTravel * .55 + uTime * .02;
  vec2 one = s - vec2(.86 + .1 * sin(t), .80 + .16 * cos(t * 1.3));
  vec2 two = s - vec2(.10 + .1 * cos(t * .8), .14 + .14 * sin(t * 1.1));
  float glow = .95 * exp(-dot(one, one) * 4.2) + .8 * exp(-dot(two, two) * 4.8);
  vec2 m = screen - uMouse.xy;
  glow += .3 * uMouse.z * exp(-dot(m, m) * 5.);

  // The stone is only visible where light falls on it, and always quiet enough to read on
  float stone = 1. + .3 * layers + .12 * dice.y;
  vec3 c = vec3(.078, .058, .050) * (1. + .5 * layers) + uTint * glow * .6 * stone;
  float px = 1.5 / uSize.y;
  c *= 1. - .3 * (1. - smoothstep(.0007, .0007 + px, min(edge.x, edge.y)));
  // Fine noise, so the soft light has no steps
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
  colour = vec4(c, 1.);
}`

const SAND: Rgb = [0.36, 0.26, 0.19]

/** The strongest colour of a photo, calm enough to be a light on a dark wall */
function lightColour(pixels: Uint8ClampedArray): Rgb {
  const sum = [0, 0, 0]
  let total = 0
  for (let i = 0; i < pixels.length; i += 4) {
    const c = [pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255]
    const max = Math.max(...c)
    const weight = (max - Math.min(...c)) * max + 0.004
    c.forEach((v, k) => { sum[k] += v * weight })
    total += weight
  }
  const mean = sum.map((v) => v / total)
  const grey = mean[0] * 0.3 + mean[1] * 0.59 + mean[2] * 0.11 || 0.01
  // Same brightness for every photo, and never a loud colour
  return mean.map((v) => Math.min(0.5, Math.max(0.1, 0.27 * (1 + (v / grey - 1) * 0.95)))) as Rgb
}

/** Reads a tiny copy from our own image server, because the browser blocks reading pixels from other sites */
async function readLight(url: string): Promise<Rgb> {
  try {
    const img = new Image()
    img.src = getImageProps({ src: url, alt: '', width: 32, height: 32 }).props.src
    await img.decode()
    const cv = document.createElement('canvas')
    cv.width = cv.height = 16
    const ctx = cv.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0, 16, 16)
    return lightColour(ctx.getImageData(0, 0, 16, 16).data)
  } catch {
    return SAND
  }
}

/**
 * Background of a project page: a dark stone wall, lit by the project's own photos. The light has the colour
 * of the cover first, and then of each room while you scroll to it.
 * Put it first in a `relative isolate` parent.
 */
export function NightWall({ slug, photos }: { slug: string; photos: string[] }) {
  const [tints, setTints] = useState<Rgb[]>([SAND])
  const seed = [...slug].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 997, 7) / 40
  const list = photos.join('\n')

  useEffect(() => {
    let gone = false
    Promise.all(list.split('\n').map(readLight)).then((found) => { if (!gone) setTints(found) })
    return () => { gone = true }
  }, [list])

  return <ShaderCanvas fragment={FRAGMENT} tints={tints} seed={seed} />
}
