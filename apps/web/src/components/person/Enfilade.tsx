import { ShaderCanvas, type Rgb } from '../motion/ShaderCanvas'

const FRAGMENT = `
const float ROOM = 1.5;   // length of a room
const float WIDE = .98;   // half its width
const float FLOOR = -.52;
const float TOP = .86;
const float DOOR = .40;   // half the width of a door
const float SPRING = .24; // where the arch begins

// Distance to the door opening: below zero = inside it
float door(vec2 p) {
  float arch = p.y > SPRING ? length(p - vec2(0., SPRING)) - DOOR : abs(p.x) - DOOR;
  return arch;
}
// Lamps get stronger towards the far end of the house
float lamp(float k) { return .62 + .42 * smoothstep(.5, 5., k); }

void main() {
  vec2 screen = gl_FragCoord.xy / uSize.y;
  float wide = uSize.x / uSize.y;
  // Big screens: the doors stand right of the portrait
  vec2 eye = vec2(wide > 1. ? wide * .665 : wide * .5, .5);
  vec2 look = uMouse.z * (uMouse.xy - eye) * .05;
  vec3 ray = vec3((screen - eye) * .74 + look * .6, 1.);
  // Scrolling walks forward. On arrival you take the last step into the first room.
  float cam = uTravel * .85 + 1.05 - .5 * exp(-uAge * 1.1);
  float first = floor(cam / ROOM);
  float inRoom = cam - first * ROOM;

  vec3 warm = uTint;
  vec3 sum = vec3(0.);
  float open = 1.; // how much of this pixel still looks further
  for (int i = 0; i < 9; i++) {
    float k = float(i);
    float z = (k + 1.) * ROOM - inRoom;
    float near = max(0., z - ROOM);
    float light = lamp(k + 1. - inRoom / ROOM);

    // Side walls, floor and ceiling of this room
    vec2 a = vec2(ray.x > 0. ? WIDE : -WIDE, ray.y > 0. ? TOP : FLOOR) - look * .5;
    vec2 hit = a / (abs(ray.xy) + 1e-4) * sign(ray.xy) * 1.;
    hit = abs(hit);
    float far = min(hit.x, hit.y);
    if (far < z) {
      vec3 q = ray * far;
      float deep = clamp((q.z - near) / ROOM, 0., 1.);
      float v;
      if (hit.x < hit.y) v = .30 + .22 * deep;
      else if (ray.y > 0.) v = .16 + .12 * deep;
      else {
        // Light from the next room falls through the door onto the floor
        float spill = smoothstep(.40 + .3 * (1. - deep), .16, abs(q.x)) * deep * deep;
        v = .22 + .1 * deep + 1.05 * spill;
      }
      sum += open * warm * v * light;
      open = 0.;
      break;
    }

    // The wall with the next door
    vec2 w = ray.xy * z + look * .5;
    float d = door(w);
    float soft = 1.6 * z / uSize.y;
    float solid = smoothstep(-soft, soft, d);
    float v = .36 + .20 * exp(-dot(w - vec2(0., .62), w - vec2(0., .62)) * 2.2) - .1 * smoothstep(.2, -.5, w.y);
    // Edge of the opening catches the light of the room behind it
    v += .75 * lamp(k + 2.) * exp(-max(d, 0.) * 70.) + .1 * exp(-max(d, 0.) * 9.);
    // A thin moulding around the door
    v -= .10 * smoothstep(soft + .004, 0., abs(d - .055));
    sum += open * solid * warm * v * light;
    open *= 1. - solid;
    if (open < .01) break;
  }
  // The light at the end
  sum += open * warm * 1.35;

  // Dim enough to read on, also in the brightest place
  sum = sum / (1. + sum * .9);
  sum *= .78 + .22 * smoothstep(0., .5, abs(screen.y - .5) + .25);
  // On phones the text lies right over the doors
  if (wide < 1.) sum *= .8;
  sum += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
  colour = vec4(sum + vec3(.018, .012, .010), 1.);
}`

/** The light in the house: amber for the first founder, a cooler olive sand for the second */
const LIGHTS: Rgb[] = [[0.42, 0.27, 0.165], [0.31, 0.3, 0.215]]
/** Ready-made lists, so the canvas does not get a new one on every render */
const PAIRS = LIGHTS.map((own) => LIGHTS.map((next): Rgb[] => [own, own, next]))

/**
 * Background of a founder's profile: rooms in a row, door behind door, with a warm light at the end.
 * Scrolling walks through them, as if the founder shows you the house. Each founder has their own light,
 * and at the end of the page it changes to the light of the next founder.
 * Put it first in a `relative isolate` parent.
 */
export function Enfilade({ index, next }: { index: number; next: number }) {
  return <ShaderCanvas fragment={FRAGMENT} tints={PAIRS[index % LIGHTS.length][next % LIGHTS.length]} />
}
