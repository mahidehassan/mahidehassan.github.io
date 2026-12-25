import { clamp } from "../mug/shape.ts";
import { shown } from "../lib/shown.ts";
import { createBeans, underneath, WIDE, type Pointer } from "./beans.ts";
import { createPainter } from "./draw.ts";
import { poured } from "./poured.ts";

const FLY = 3200; // milliseconds for the beans to become the portrait

/**
 * The beans fly in and become the portrait in `box`, make room for the pointer, and leave when the greeting scrolls away.
 * With the 3D mug they pour into it, and the mug draws them from there. Without it they pour down.
 * `under` is the soft picture below them. Calls `onLost` if the browser drops the graphics. `signal` stops everything.
 */
export async function startPortrait(box: HTMLElement, canvas: HTMLCanvasElement, under: HTMLElement, signal: AbortSignal, onLost: () => void) {
  const picture = Object.assign(new Image(), { src: "/portrait/shapes.webp" });
  const [list] = await Promise.all([fetch("/portrait/beans.json").then((file) => file.json() as Promise<number[]>), picture.decode(), shown()]);
  signal.throwIfAborted(); // before the canvas is touched: another start may be using it already
  const beans = createBeans(list), painter = createPainter(canvas, list, picture), hero = canvas.closest<HTMLElement>(".hero")!;
  let began = 0, frame = 0, moving = false, seen = "", pointer: Pointer | undefined;

  const paint = (now: number) => {
    frame = requestAnimationFrame(paint);
    began ||= now;
    const page = hero.getBoundingClientRect(), sheet = box.getBoundingClientRect(), from = canvas.getBoundingClientRect();
    const share = poured.share, fall = share === undefined ? clamp(-page.top / (page.height * 0.85)) : 0;
    const gather = share ? 1 : Math.min((now - began) / FLY, 1), near = share ? undefined : pointer; // once they pour, the beans no longer wait for anything
    const view = { left: sheet.left - from.left, top: sheet.top - from.top, scale: sheet.width / WIDE, width: from.width, height: from.height };
    // Nothing is drawn when nothing changes.
    const next = [gather, fall, share, ...Object.values(view).map(Math.round), devicePixelRatio, near?.x, near?.y].join();
    if (next === seen && !moving) return;
    seen = next;
    moving = beans.place(view, gather, fall, near && { x: near.x - from.left, y: near.y - from.top }, share);
    under.style.opacity = String(underneath(gather, fall || (share ?? 0)));
    painter.draw(beans.spots);
  };

  const point = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; };
  const leave = () => { pointer = undefined; };
  hero.addEventListener("pointermove", point, { signal });
  hero.addEventListener("pointerleave", leave, { signal });
  hero.addEventListener("pointercancel", leave, { signal });
  canvas.addEventListener("webglcontextlost", onLost, { signal });
  const sight = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry!.isIntersecting) frame = requestAnimationFrame(paint);
  });
  sight.observe(canvas);

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    sight.disconnect();
    painter.dispose();
  }, { once: true });
}
