import { ShaderCanvas } from '../motion/ShaderCanvas'

const FRAGMENT = `const mat2 TURN = mat2(.8, .6, -.6, .8);

void main() {
  vec2 screen = gl_FragCoord.xy / uSize.y;
  // The land moves slower than the page, so it lies far below the pictures
  vec2 p = vec2(screen.x, screen.y - uTravel * .4) * 1.35 + vec2(3.7, 8.2);

  // Mountains: bent noise with ridges
  vec2 q = p + .3 * vec2(noise(p * .9 + uTime * .012), noise(p * .9 + 7.3 - uTime * .01));
  float land = 0., size = .62;
  for (int i = 0; i < 4; i++) {
    float n = noise(q);
    land += size * mix(n, .34 - 1.2 * sqrt(n * n + .006), .3);
    q = TURN * q * 1.95 + 4.1;
    size *= .34;
  }
  land = land * 1.15 + .4;

  // Sea: long, slow swell
  vec2 w = vec2(p.x * .55, p.y * 2.1) + .25 * noise(p * 1.4 - uTime * .05);
  float water = .16 + .16 * noise(w + vec2(uTime * .03, uTime * .06)) + .035 * noise(w * 2.7 - uTime * .09);

  // The coast comes up from the bottom of the screen towards the end of the page
  float down = 1. - gl_FragCoord.y / uSize.y;
  float sea = smoothstep(.94, 1.16, uProgress * 1.12 + down * .34 + land * -.22 + .06);
  float h = mix(land, water, sea);

  vec2 m = screen - uMouse.xy;
  h += uMouse.z * mix(.17, .05, sea) * exp(-dot(m, m) * 16.);

  // Light from the upper left
  vec2 slope = vec2(dFdx(h), dFdy(h)) * uSize.y;
  float light = dot(normalize(vec3(-slope * .75, 1.)), normalize(vec3(-.55, .6, .58)));

  vec3 ground = mix(vec3(.070, .052, .045), vec3(.225, .170, .140), clamp(h * .75 + (light - .58) * .75, 0., 1.));
  vec3 deep = mix(vec3(.045, .058, .062), vec3(.120, .155, .158), clamp(.3 + (light - .58) * 2.2, 0., 1.));
  vec3 c = mix(ground, deep, sea);

  // Height lines, every fifth one stronger
  float f = h * mix(30., 40., sea);
  float w1 = max(fwidth(f), 1e-4);
  float line = 1. - smoothstep(.2, 1.25, abs(fract(f - .5) - .5) / w1);
  float strong = 1. - smoothstep(.4, 1.7, abs(fract(f / 5. - .5) - .5) / (w1 / 5.));
  // Too close together they would turn into a grey spot
  float room = 1. - smoothstep(.25, .7, w1);
  float glow = uMouse.z * exp(-dot(m, m) * 11.);
  c += mix(vec3(.75, .65, .56), vec3(.56, .66, .66), sea) * room * (line * (.13 + .16 * glow) + strong * (.17 + .2 * glow));

  colour = vec4(c, 1.);
}`

/**
 * Background of the Projects page: the land "between the mountains and the sea" (the page's own intro),
 * drawn like a site plan with height lines. Scrolling travels from the mountains down to the coast,
 * and the ground rises a little under the mouse.
 * Put it first in a `relative isolate` parent. Without WebGL the flat dark page stays.
 */
export function Terrain() {
  return <ShaderCanvas fragment={FRAGMENT} />
}
