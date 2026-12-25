/** Sizes and maths for the mug. No Three.js here, so all of it can be tested. */
export type Point3 = [x: number, y: number, z: number];
type Pair = [number, number];

export const TALL = 1.7;
export const FLOOR = 0.1;
export const MIDDLE = 0.85; // the point the mug tilts around
export const FULL = 1.63; // the foam meets the wall just under the rim
export const HEAP = 0.22; // and is piled this much higher in the middle
export const COFFEE = 0.755; // one part coffee to two and a half parts milk and foam
/** The turn it finishes on: handle at the front right, letter upright. */
export const END = 0.07;

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Measured from Mahide's mug picture: a little taller than the rim is wide, sides that narrow towards the base, rounded corners.
export const RIM = 0.8;
const WALL = 0.07;
const side = (y: number) => RIM - 0.36 * clamp(1 - y / TALL) ** 1.7;

/** Radius of the outside at a height. */
export const outsideAt = (y: number) => side(y) - 0.13 * clamp(1 - y / 0.2) ** 2.2;

/** Radius of the inside at a height. The floor curves up into the wall. */
export function insideAt(y: number) {
  const up = clamp((y - FLOOR) / 0.34);
  return (side(y) - WALL) * mix(0.62, 1, Math.sqrt(1 - (1 - up) ** 2));
}

/** The middle line of the handle, seen from the side. It starts and ends just outside the wall. */
export const HANDLE: Pair[] = [[0.82, 1.375], [0.93, 1.36], [1.04, 1.275], [1.085, 1.12], [1.06, 0.95], [0.97, 0.8], [0.86, 0.7], [0.75, 0.625]];
export const HANDLE_THICK = 0.092;

/** How the mug stands. Angles in radians. */
export type Pose = { roll: number; nod: number };

/** From a direction in the room to the mug's own space, before its spin. */
export function toMug([x, y, z]: Point3, { roll, nod }: Pose): Point3 {
  const cr = Math.cos(roll), sr = Math.sin(roll), cn = Math.cos(nod), sn = Math.sin(nod);
  const x1 = x * cr + y * sr, y1 = -x * sr + y * cr;
  return [x1, y1 * cn + z * sn + MIDDLE, -y1 * sn + z * cn];
}

/** From the mug's own space to the room, measured from the mug's middle. */
export function toRoom([x, y, z]: Point3, { roll, nod }: Pose): Point3 {
  const cr = Math.cos(roll), sr = Math.sin(roll), cn = Math.cos(nod), sn = Math.sin(nod);
  const h = y - MIDDLE, y1 = h * cn - z * sn;
  return [x * cr - y1 * sr, x * sr + y1 * cr, h * sn + z * cn];
}

/** The top of a drink stays level when the mug leans. This finds where it meets the wall, all the way round. */
export function levelEdge(level: number, pose: Pose, steps: number) {
  const centre = toRoom([0, level, 0], pose);
  const reach: number[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2, cos = Math.cos(a), sin = Math.sin(a);
    let near = 0, far = 1.6;
    for (let n = 0; n < 16; n++) {
      const r = (near + far) / 2;
      const [x, y, z] = toMug([centre[0] + r * cos, centre[1], centre[2] + r * sin], pose);
      if (y < TALL && Math.hypot(x, z) < insideAt(y)) near = r; else far = r;
    }
    reach.push(near);
  }
  return { centre, reach };
}

/**
 * Height of the foam, as a share of the heap. `part` is 0 in the middle and 1 at the wall.
 * Nearly flat where the letter goes, then a round shoulder. Soft lumps keep it from looking like a lid.
 */
export function foamAt(part: number, angle: number) {
  const x = part * Math.cos(angle), z = part * Math.sin(angle);
  const lumps = Math.sin(x * 5.1 + z * 2.3 + 0.7) * Math.sin(z * 4.7 - x * 1.9 + 2.1) + 0.5 * Math.sin(x * 9.3 - z * 4.1) * Math.sin(z * 8.7 + x * 3.3 + 1);
  return Math.sqrt(1 - clamp(part) ** 3.4) * (1 + 0.045 * lumps);
}

/** How much wider than the mug's inside the foam is at a height above its edge. It is held by the wall, then bulges softly over the lip. */
export function foamBulge(up: number) {
  const over = clamp((up - 0.06) / 0.12);
  return 1 + 0.075 * over * over * (3 - 2 * over);
}

/** A falling drink, from `from` to `to`: sideways at a steady pace while it drops faster and faster, so it bends. */
export const pourPoint = (from: Point3, to: Point3, t: number): Point3 => [
  mix(from[0], to[0], t),
  mix(from[1], to[1], 0.2 * t + 0.8 * t * t),
  mix(from[2], to[2], t),
];

/** Thickness along the fall: wide at the top and thinner as it speeds up. */
export const pourWidth = (t: number) => mix(0.17, 0.066, clamp(t * 1.12) ** 0.7);

/** The same "random" numbers every time, so scrolling back looks the same. */
export function chance(n: number) {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}

/** The cocoa lands as an M, one line of the letter for each shake. */
export const LETTER: [Pair, Pair][] = [
  [[-0.4, 0.38], [-0.34, -0.38]], [[-0.34, -0.38], [0, 0.14]], [[0, 0.14], [0.34, -0.38]], [[0.34, -0.38], [0.4, 0.38]],
];

export type Grain = { shake: number; wait: number; x: number; z: number; size: number; drift: number };

/** Falling cocoa. Each grain lands on the line its shake draws. */
export const grains = (each: number): Grain[] =>
  LETTER.flatMap(([a, b], shake) => Array.from({ length: each }, (_, i) => {
    const n = shake * 1000 + i * 7, along = (i + 0.5) / each;
    return {
      shake, wait: along * 0.35 + chance(n) * 0.2,
      x: mix(a[0], b[0], along) + (chance(n + 1) - 0.5) * 0.12,
      z: mix(a[1], b[1], along) + (chance(n + 2) - 0.5) * 0.12,
      size: 0.6 + chance(n + 3) * 0.8, drift: chance(n + 4) - 0.5,
    };
  }));

/** How long one grain takes to fall, as a share of a shake. */
export const FALL = 0.45;

/** Beans around the greeting: size, turn, then across and down on a wide screen and on a phone. They keep clear of the portrait. Two wait above a phone's screen. */
export const BEANS: [size: number, turn: number, wide: [number, number], phone: [number, number]][] = [
  [0.9, 0.4, [0.08, 0.2], [0.09, 0.24]], [0.6, 2.1, [0.2, 0.82], [0.17, 0.07]], [0.7, 3.4, [0.34, 0.1], [0.82, 0.06]], [0.5, 5.1, [0.45, 0.9], [0.07, 0.46]],
  [0.55, 1.2, [0.54, 0.16], [0.3, -0.1]], [0.8, 4.2, [0.52, 0.76], [0.66, -0.14]], [0.65, 2.8, [0.87, 0.2], [0.9, 0.26]], [1, 5.9, [0.95, 0.46], [0.97, 0.5]],
];
