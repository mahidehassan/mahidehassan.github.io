import { leaves, TRIP } from "../portrait/beans.ts";
import { chance, clamp, FLOOR, insideAt, mix, type Point3 } from "./shape.ts";

/** How high the beans lie in the mug. The water covers them. */
export const PILE = 0.4;
/** Only the top of the pile can ever be seen, so the beans below it are not kept. */
const SEEN = 0.7;
/** The last part of the trip: from above the rim down to the pile. */
const DROP = 0.18;

export type Falling = {
  /** Where it is in the portrait, on the portrait's own sheet. */
  x: number; y: number;
  /** From 0, dark, to 1, white. */
  light: number;
  /** When it leaves the portrait, as a share of the whole pour. */
  start: number;
  luck: [number, number, number, number];
  /** Where it comes to rest inside the mug, measured from the middle of the floor. */
  rest: Point3;
};

/** Every bean of the portrait, the first to leave first. `list` is the file the portrait is drawn from. */
export function fallingBeans(list: number[]): Falling[] {
  const beans = Array.from({ length: list.length / 4 }, (_, i) => {
    const y = list[i * 4 + 1]! / 10, luck = [1, 2, 3, 4].map((n) => chance(i * 5 + n)) as Falling["luck"];
    return { x: list[i * 4]! / 10, y, light: list[i * 4 + 2]! / 13, start: leaves(y, i), luck, rest: [0, 0, 0] as Point3 };
  }).sort((a, b) => a.start - b.start);
  beans.forEach((bean, i) => {
    const angle = bean.luck[0] * Math.PI * 2, out = Math.sqrt(bean.luck[1]);
    const up = 0.07 + PILE * (i / beans.length) + 0.05 * (1 - out) * PILE, reach = (insideAt(FLOOR + up) - 0.05) * out;
    bean.rest = [Math.cos(angle) * reach, up, Math.sin(angle) * reach];
  });
  return beans;
}

/** `landed` beans are in the mug, and the ones from there up to `left` are in the air. */
export function inTheAir(beans: Falling[], fall: number) {
  const before = (time: number) => {
    let low = 0, high = beans.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (beans[middle]!.start < time) low = middle + 1; else high = middle;
    }
    return low;
  };
  return { landed: before(fall - TRIP), left: before(fall) };
}

/** The first bean that is kept once it has landed. */
export const firstSeen = (beans: Falling[]) => Math.floor(beans.length * SEEN);

/**
 * One bean on its way, `trip` from 0 to 1. It goes from `home` to a point above the rim, `mouth` high, then down to `rest`.
 * All three are places in the room. Beans that start below the rim rise over it, so none goes through the wall.
 */
export function flight({ luck: [a, b, c, d] }: Falling, trip: number, home: Point3, mouth: number, rest: Point3): Point3 {
  const t = clamp(trip / (1 - DROP)), drop = clamp((trip - 1 + DROP) / DROP), low = home[1] < mouth + 0.15;
  const over = low ? t ** 2.2 : t, across = over * over * (3 - 2 * over), bow = Math.sin(t * Math.PI);
  const angle = a * Math.PI * 2, out = Math.sqrt(b) * 0.42;
  const x = mix(home[0], Math.cos(angle) * out, across) + bow * (c - 0.5) * 0.5;
  const y = low ? mix(home[1], mouth, 1 - (1 - t) ** (1.5 + a)) + bow * (0.12 + 0.6 * c * d) : mix(home[1], mouth, t ** 1.7);
  const z = mix(home[2], Math.sin(angle) * out, across) + bow * (d - 0.5) * 0.4;
  return [mix(x, rest[0], drop), mix(y, rest[1], drop * drop), mix(z, rest[2], drop)];
}
