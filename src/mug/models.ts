import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, DataTexture, LatheGeometry, LinearFilter, RGBAFormat, SphereGeometry, Vector2, Vector3,
} from "three";
import { chance, clamp, FLOOR, foamAt, foamBulge, HANDLE, HANDLE_THICK, HEAP, insideAt, LETTER, mix, outsideAt, pourPoint, pourWidth, TALL, type Point3 } from "./shape.ts";

/** The body: up the outside, over a rounded lip, then down the inside to the floor. */
export function bodyGeometry() {
  const points = [new Vector2(0, 0.02), new Vector2(0.24, 0.02), new Vector2(0.265, 0.004), new Vector2(0.29, 0), new Vector2(0.315, 0.003)];
  const outer = outsideAt(TALL), inner = insideAt(TALL), lip = (outer - inner) / 2;
  for (let i = 1; i <= 40; i++) {
    const y = mix(0.012, TALL - lip, (i / 40) ** 1.5);
    points.push(new Vector2(outsideAt(y), y));
  }
  for (let i = 1; i < 16; i++) {
    const a = (i / 16) * Math.PI;
    points.push(new Vector2(outer - lip + Math.cos(a) * lip, TALL - lip + Math.sin(a) * lip));
  }
  for (let i = 0; i <= 44; i++) {
    const y = mix(TALL - lip, FLOOR, 1 - (1 - i / 44) ** 1.8);
    points.push(new Vector2(insideAt(y), y));
  }
  points.push(new Vector2(insideAt(FLOOR) * 0.85, FLOOR - 0.004), new Vector2(0.15, FLOOR - 0.006), new Vector2(0, FLOOR - 0.006));
  return new LatheGeometry(points, 128);
}

/** How far a point must travel to reach the middle of the wall. */
function toWall(at: Vector3, way: Vector3) {
  let near = 0, far = 0.4;
  for (let n = 0; n < 20; n++) {
    const d = (near + far) / 2, y = at.y + way.y * d;
    if (Math.hypot(at.x + way.x * d, at.z + way.z * d) > outsideAt(y) - 0.035) near = d; else far = d;
  }
  return near;
}

/** The handle: a chunky loop that widens a little where it meets the wall. Both ends are cut to the shape of the wall. */
export function handleGeometry() {
  const curve = new CatmullRomCurve3(HANDLE.map(([x, y]) => new Vector3(x, y, 0)), false, "centripetal");
  const along = 72, round = 24, position: number[] = [], normal: number[] = [], index: number[] = [];
  const out = new Vector3(), side = new Vector3(0, 0, 1), way = new Vector3(), at = new Vector3();
  for (let i = 0; i <= along; i++) {
    const t = clamp((i - 1) / (along - 2)), middle = curve.getPointAt(t), end = i === 0 ? -1 : i === along ? 1 : 0;
    curve.getTangentAt(t, way);
    out.crossVectors(way, side).normalize();
    way.multiplyScalar(end);
    const flare = 1 + 0.07 * Math.exp(-Math.min(t, 1 - t) * 9), thick = HANDLE_THICK * flare, wide = 0.115 * flare;
    for (let j = 0; j <= round; j++) {
      const a = (j / round) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      at.set(middle.x + out.x * c * thick, middle.y + out.y * c * thick, s * wide);
      if (end) at.addScaledVector(way, toWall(at, way));
      position.push(at.x, at.y, at.z);
      const n = new Vector3(out.x * c / thick, out.y * c / thick, s / wide).normalize();
      normal.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j, b = a + round + 1;
    index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setIndex(index);
  return geometry;
}

/** One coffee bean, about 0.4 long: flat underneath and split by a curved crease. Small beans need fewer points. */
export function beanGeometry(around = 40, along = 28) {
  const geometry = new SphereGeometry(1, around, along);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const crease = Math.exp(-(((y - 0.13 * Math.sin(x * 2.8)) / 0.11) ** 2)) * 0.42 * (1 - x * x * 0.8);
    position.setXYZ(i, x * 0.2, y * 0.14, z > 0 ? z * 0.085 - (z > 0.15 ? crease * 0.085 : 0) : z * 0.115);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The top of the drink: rings of points that `level()` moves to meet the wall. */
export function topGeometry(steps: number, rings: number) {
  const count = steps * rings + 1, index: number[] = [], share = new Float32Array(count);
  for (let ring = 0; ring < rings; ring++) for (let i = 0; i < steps; i++) {
    const next = (i + 1) % steps, here = 1 + ring * steps;
    share[here + i] = Math.sin(((ring + 1) / rings) * (Math.PI / 2)); // closer together at the wall, where the foam curves most
    if (ring === 0) index.push(0, here + next, here + i);
    else index.push(here - steps + i, here - steps + next, here + i, here - steps + next, here + next, here + i);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(count * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute("share", new BufferAttribute(share, 1));
  geometry.setIndex(index);

  const spots = Array.from({ length: count }, () => new Vector3()), around = new Vector3(), out = new Vector3();
  const foam = share.map((part, n) => foamAt(part, ((n - 1) % steps) / steps * Math.PI * 2));

  /** `dome` is how high the foam is piled, `face` is how far the mug has turned: the foam turns with it. */
  const level = (reach: number[], dome: number, face: number) => {
    const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal");
    spots[0]!.set(0, dome * foam[0]!, 0);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + face, c = Math.cos(a), s = Math.sin(a);
      const at = ((((face / (Math.PI * 2)) * steps + i) % steps) + steps) % steps, low = Math.floor(at) % steps;
      const wall = mix(reach[low]!, reach[(low + 1) % steps]!, at - Math.floor(at));
      for (let n = 1 + i; n < count; n += steps) {
        const up = dome * foam[n]!, r = wall * share[n]! * foamBulge(up);
        spots[n]!.set(r * c, up, r * s);
      }
    }
    spots.forEach((spot, n) => {
      const cling = Math.max(0, share[n]! - 0.94) / 0.06; // a drink climbs a little where it touches the wall
      position.setXYZ(n, spot.x, spot.y + 0.012 * cling * cling * (1 - dome / HEAP), spot.z);
      if (n === 0) return;
      const i = (n - 1) % steps, first = n - i;
      around.subVectors(spots[first + ((i + 1) % steps)]!, spots[first + ((i + steps - 1) % steps)]!);
      out.subVectors(spots[n + steps < count ? n + steps : n]!, spots[Math.max(0, n - steps)]!);
      around.cross(out).normalize();
      normal.setXYZ(n, around.x, around.y, around.z);
    });
    position.needsUpdate = normal.needsUpdate = true;
  };
  return { geometry, level };
}

/** A falling drink. `shape()` redraws it between two points; `head` and `tail` are how far its ends have fallen. */
export function pourGeometry() {
  const along = 64, round = 20, count = (along + 1) * (round + 1), index: number[] = [];
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(count * 3), 3), normal = new BufferAttribute(new Float32Array(count * 3), 3);
  for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j, b = a + round + 1;
    index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
  geometry.setIndex(index);

  const shape = (from: Point3, to: Point3, head: number, tail: number, size: number, flow: number) => {
    const long = new Vector3(), across = new Vector3(), deep = new Vector3(0, 0, 1);
    for (let i = 0; i <= along; i++) {
      const part = i / along, t = mix(tail, head, part), [x, y, z] = pourPoint(from, to, t), [x2, y2, z2] = pourPoint(from, to, t + 0.01);
      long.set(x2 - x, y2 - y, z2 - z).normalize();
      across.crossVectors(long, deep.set(0, 0, 1)).normalize();
      deep.crossVectors(across, long).normalize();
      const ends = (head < 1 ? Math.sqrt(Math.max(0, 1 - part ** 10)) : 1 + 0.5 * Math.max(0, part - 0.95) / 0.05) * (tail > 0 ? Math.sqrt(Math.max(0, 1 - (1 - part) ** 10)) : 1);
      const wave = 1 + 0.07 * Math.sin(t * 19 - flow * 24) + 0.04 * Math.sin(t * 41 - flow * 37);
      const wide = pourWidth(t) * size * ends * wave;
      for (let j = 0; j <= round; j++) {
        // A little flatter than round, and it twists as it falls.
        const a = (j / round) * Math.PI * 2, twist = t * 2.4, c = Math.cos(a), s = Math.sin(a), r = wide * (1 + 0.16 * Math.cos(2 * (a - twist)));
        const n = i * (round + 1) + j, nx = across.x * c + deep.x * s, ny = across.y * c + deep.y * s, nz = across.z * c + deep.z * s;
        position.setXYZ(n, x + nx * r, y + ny * r, z + nz * r);
        normal.setXYZ(n, nx, ny, nz);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
  return { geometry, shape };
}

/** How wide the cocoa picture is on the foam. */
export const COCOA_WIDE = 1.2;

/** The M in cocoa. Red is how much powder lies there, green is when it lands (0 to 4 shakes). It is empty until `sprinkle()` has made it. That is a lot of work, so it calls `rest` often. */
export function cocoaTexture(size = 512) {
  const data = new Uint8Array(size * size * 4), texture = new DataTexture(data, size, size, RGBAFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return { texture, sprinkle: (rest: () => Promise<void> | undefined) => sprinkle(texture, data, size, rest) };
}

async function sprinkle(texture: DataTexture, data: Uint8Array, size: number, rest: () => Promise<void> | undefined) {
  const powder = new Float32Array(size * size);
  const place = (n: number) => (n / COCOA_WIDE + 0.5) * size;
  for (const [shake, [a, b]] of LETTER.entries()) {
    for (let i = 0; i < 14000; i++) {
      if (i % 500 === 0) await rest();
      const n = shake * 50000 + i * 3, t = chance(n), angle = chance(n + 1) * Math.PI * 2;
      const spread = Math.sqrt(-2 * Math.log(1 - chance(n + 2) * 0.995)) * (i % 6 === 0 ? 0.066 : 0.034);
      const cx = place(mix(a[0], b[0], t) + Math.cos(angle) * spread), cy = place(mix(a[1], b[1], t) + Math.sin(angle) * spread);
      const r = 0.8 + chance(n + 0.5) * 1.9;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(size - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(size - 1, cx + r); x++) {
        const at = y * size + x, hit = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r) * 0.7;
        powder[at] = 1 - (1 - powder[at]!) * (1 - hit);
      }
    }
  }
  for (let y = 0; y < size; y++) {
    if (y % 16 === 0) await rest();
    for (let x = 0; x < size; x++) {
      const px = ((x + 0.5) / size - 0.5) * COCOA_WIDE, py = ((y + 0.5) / size - 0.5) * COCOA_WIDE;
      let nearest = Infinity, lands = 0;
      LETTER.forEach(([a, b], shake) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)));
        const far = Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
        if (far < nearest) { nearest = far; lands = shake + t * 0.35 + 0.55; }
      });
      const at = y * size + x;
      data[at * 4] = powder[at]! * 255;
      data[at * 4 + 1] = (lands / 4) * 255;
      data[at * 4 + 3] = 255;
    }
  }
  texture.needsUpdate = true;
}
