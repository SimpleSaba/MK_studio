'use client'
import { useEffect, useRef } from 'react'
import { MOTION_OK } from './gsap'

const VERTEX = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uSize;      // canvas pixels
uniform float uTime;     // seconds
uniform float uAge;      // seconds since the canvas appeared
uniform float uTravel;   // how far the page is scrolled, in screens
uniform float uProgress; // 0 = top of the parent, 1 = its end
uniform vec3 uMouse;     // position in screens, strength
uniform vec3 uTint;      // the page's own colour
uniform float uSeed;     // makes every page's pattern different
out vec4 colour;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1. + 2. * fract(sin(p) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
             mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y);
}
`

export type Rgb = [number, number, number]

type Props = {
  /** GLSL with a main(). The uniforms above and noise() are already there. Keep it a constant. */
  fragment: string
  /** Colours are mixed from the first to the last while the parent scrolls past. A change fades in. */
  tints?: Rgb[]
  seed?: number
}

const NO_TINTS: Rgb[] = [[0, 0, 0]]

/**
 * A living background drawn by a shader (WebGL2, no library). It stays on the screen while its parent scrolls.
 * Put it first in a `relative isolate` parent, and give the parent a background for browsers without WebGL.
 */
export function ShaderCanvas({ fragment, tints = NO_TINTS, seed = 0 }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const colours = useRef(tints)
  const redraw = useRef(() => {})

  useEffect(() => {
    colours.current = tints
    redraw.current()
  }, [tints])

  useEffect(() => {
    const el = root.current!
    const cv = canvas.current!
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl) return

    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, HEAD + fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('ShaderCanvas:', gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const at = (name: string) => gl.getUniformLocation(program, name)
    const u = {
      size: at('uSize'), time: at('uTime'), age: at('uAge'), travel: at('uTravel'), progress: at('uProgress'),
      mouse: at('uMouse'), tint: at('uTint'), seed: at('uSeed'),
    }

    const motion = window.matchMedia(MOTION_OK).matches
    const mouse = { x: 0.8, y: 0.5, on: 0, tx: 0.8, ty: 0.5, ton: 0 }
    const born = performance.now()
    let raf = 0
    let last = 0
    let progress = -1
    let tint: Rgb | null = null
    // A picture that does not use the time only changes with the scroll, the mouse and the colours
    const alive = /\buTime\b/.test(fragment)
    const ageing = /\buAge\b/.test(fragment) ? 9000 : 1500
    let shown = ''
    let frames = 0
    let spent = 0
    let before = 0
    let quality = 1

    const draw = (now: number) => {
      const box = el.getBoundingClientRect()
      const vh = window.innerHeight
      gl.uniform2f(u.size, cv.width, cv.height)
      gl.uniform1f(u.time, motion ? now / 1000 : 0)
      gl.uniform1f(u.age, motion ? Math.max(0, now - born) / 1000 : 60)
      // Without motion the picture stays still: only the page moves over it
      gl.uniform1f(u.travel, motion ? -box.top / vh : 0)
      // Eased, because a filter can change the height of the page at once
      const target = motion ? Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - vh))) : 0
      progress = progress < 0 ? target : progress + (target - progress) * 0.12
      gl.uniform1f(u.progress, progress)
      gl.uniform3f(u.mouse, mouse.x, mouse.y, mouse.on)
      const list = colours.current
      const place = progress * (list.length - 1)
      const from = list[Math.floor(place)]
      const to = list[Math.ceil(place)]
      const goal = from.map((c, i) => c + (to[i] - c) * (place % 1)) as Rgb
      tint = tint && motion ? (tint.map((c, i) => c + (goal[i] - c) * 0.06) as Rgb) : goal
      gl.uniform3f(u.tint, ...tint)
      gl.uniform1f(u.seed, seed)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      cv.style.opacity = '1'
    }
    redraw.current = () => { if (!motion) draw(performance.now()) }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      // Too much work for this device: draw fewer pixels
      const gap = now - before
      before = now
      if (gap < 200 && ++frames <= 60) {
        spent += gap
        if (frames === 60) {
          if (spent / 60 > 23 && quality > 0.5) {
            quality -= 0.25
            resize()
          }
          frames = spent = 0
        }
      }
      // 40 frames a second are enough for something this slow
      if (now - last < 24) return
      last = now
      mouse.x += (mouse.tx - mouse.x) * 0.09
      mouse.y += (mouse.ty - mouse.y) * 0.09
      mouse.on += (mouse.ton - mouse.on) * 0.06
      // Nothing changed since the last picture: leave the graphics chip alone
      const top = el.getBoundingClientRect().top
      const state = [top, mouse.x.toFixed(3), mouse.y.toFixed(3), mouse.on.toFixed(2), tint?.map((c) => c.toFixed(3)), progress.toFixed(4), colours.current.length].join()
      if (!alive && now - born > ageing && state === shown) return
      shown = state
      draw(now)
    }

    const resize = () => {
      // Soft pictures: phones and very large screens don't need every pixel
      const coarse = window.matchMedia('(pointer: coarse)').matches
      const most = Math.sqrt(2_400_000 / Math.max(1, cv.clientWidth * cv.clientHeight))
      const ratio = Math.min(window.devicePixelRatio, coarse ? 1.1 : 1.5, most) * quality
      const w = Math.round(cv.clientWidth * ratio)
      const h = Math.round(cv.clientHeight * ratio)
      if (!w || !h || (w === cv.width && h === cv.height)) return
      cv.width = w
      cv.height = h
      gl.viewport(0, 0, w, h)
      draw(performance.now())
    }
    const size = new ResizeObserver(resize)
    size.observe(cv)
    resize()

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const box = cv.getBoundingClientRect()
      mouse.tx = (e.clientX - box.left) / box.height
      mouse.ty = 1 - (e.clientY - box.top) / box.height
      mouse.ton = 1
    }
    const leave = () => { mouse.ton = 0 }

    // Runs only while the page part is on the screen (the browser itself pauses hidden tabs)
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && motion) raf = requestAnimationFrame(loop)
    })
    seen.observe(el)
    if (motion) {
      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
    }
    return () => {
      redraw.current = () => {}
      cancelAnimationFrame(raf)
      size.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [fragment, seed])

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
      <canvas ref={canvas} className="sticky top-0 block h-[100svh] w-full opacity-0 transition-opacity duration-1000" />
    </div>
  )
}
