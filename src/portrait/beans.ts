import { chance, clamp, mix } from "../mug/shape.ts";

/** The portrait is measured on its own sheet, 500 wide and 600 tall. */
export const WIDE = 500;
const TALL = 600, SIZE = 8.8; // of one bean
const PUSH = 62; // how far around the pointer the beans make room

/** Where the sheet lies on the canvas, in pixels. */
export type View = { left: number; top: number; scale: number; width: number; height: number };
export type Pointer = { x: number; y: number };

/** 1 is solid. The loose beans at the bottom fade into the page. */
export function fade(y: number) {
  const t = clamp((y - 385) / 240);
  return 1 - t * t * (3 - 2 * t);
}

/** When a bean leaves for the mug, as a share of the whole pour. The shirt goes first and the hair last. */
export const leaves = (y: number, i: number) => Math.max(0, 0.5 * (1 - y / TALL)) + 0.2 * chance(i * 3 + 9);
/** How long one bean is on its way to the mug, as a share of the whole pour. */
export const TRIP = 0.3;

/** How much of the soft picture under the beans can be seen. It fills the small gaps in the face. */
export const underneath = (gather: number, fall: number) => clamp((gather - 0.72) / 0.28) * clamp(1 - fall * 5);

/**
 * `list` has four numbers for each bean: across and down (times ten), how light it is (0 to 13), and which shape it has.
 * `place()` fills `spots` with four numbers for each bean: x, y, size, and how solid it is.
 */
export function createBeans(list: number[]) {
  const count = list.length / 4, spots = new Float32Array(count * 4), push = new Float32Array(count * 4);
  const start = Float32Array.from({ length: count }, (_, i) => leaves(list[i * 4 + 1]! / 10, i));
  const luck = Float32Array.from({ length: count * 3 }, (_, i) => chance(i));

  /**
   * `gather` goes from 0 (spread over the page) to 1 (the portrait). `fall` goes from 0 to 1 as the greeting scrolls away.
   * `share` is how much has gone into the mug: those beans are drawn there, so they are left out here.
   * The answer is true while beans are still moving because of the pointer.
   */
  function place(view: View, gather: number, fall: number, pointer?: Pointer, share = 0) {
    const { left, top, scale, width } = view, drop = view.height * 0.71, near = PUSH * Math.max(scale, 0.7), under = underneath(gather, fall || share);
    let moving = false;
    for (let i = 0; i < count; i++) {
      const at = i * 4, x = list[at]! / 10, y = list[at + 1]! / 10, a = luck[i * 3]!, b = luck[i * 3 + 1]!, c = luck[i * 3 + 2]!;
      const homeX = left + x * scale, homeY = top + y * scale;

      // The way in: from the sky, each one in its own time, and the lower ones a little earlier.
      const t = clamp((gather - 0.42 * a - 0.12 * (1 - y / TALL)) / 0.44), away = (1 - t) ** 3;
      let toX = homeX + away * (b - 0.5) * width * 1.1 + Math.sin((1 - away) * Math.PI) * (c - 0.5) * 160 * scale;
      let toY = homeY - away * drop * (0.25 + 0.75 * c);

      // The way out: they pour down, and spread a little.
      const down = Math.max(0, fall * 1.5 - 0.5 * (1 - y / TALL) * a - 0.12 * b);
      toX += down * (c - 0.5) * 170 * scale;
      toY += down * down * drop * (0.8 + 1.4 * b);

      // The pointer: `push` holds how far each bean has moved and how fast. A soft spring brings it home.
      if (gather === 1) {
        const dx = pointer ? homeX + push[at]! - pointer.x : near, dy = pointer ? homeY + push[at + 1]! - pointer.y : near, far = Math.hypot(dx, dy) || 1;
        const kick = far < near ? (1 - far / near) * 3.4 / far : 0;
        for (const [n, d] of [[0, dx], [1, dy]] as const) {
          const speed = (push[at + 2 + n]! + d * kick - push[at + n]! * 0.045) * 0.86;
          push[at + 2 + n] = speed;
          push[at + n]! += speed;
          if (Math.abs(speed) > 0.02 || (!pointer && Math.abs(push[at + n]!) > 0.2)) moving = true;
        }
        toX += push[at]!;
        toY += push[at + 1]!;
      }

      // Solid while they fly. Only the finished portrait fades out at the bottom.
      const solid = mix(fade(y), 1, clamp(Math.max(away, down * 4))) * (1 - 0.36 * under) * clamp(t * 6) * clamp((1 - fall) / 0.3);
      spots[at] = toX;
      spots[at + 1] = toY;
      spots[at + 2] = SIZE * scale * (1 + away * 1.5 * b + Math.min(down, 1) * 0.8 * a);
      spots[at + 3] = start[i]! < share ? 0 : solid;
    }
    return moving;
  }

  return { count, spots, place };
}
