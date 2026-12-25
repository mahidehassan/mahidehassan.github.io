import { clamp } from "../mug/shape.ts";
import { createBeans, underneath, WIDE, type Pointer } from "./beans.ts";
import { createPainter } from "./draw.ts";

const FLY = 3200; // milliseconds for the beans to become the portrait

/**
 * The beans fly in and become the portrait in `box`, make room for the pointer, and pour down when the greeting scrolls away.
 * `under` is the soft picture below them. Calls `onLost` if the browser drops the graphics. `signal` stops everything.
 */
export async function startPortrait(box: HTMLElement, canvas: HTMLCanvasElement, under: HTMLElement, signal: AbortSignal, onLost: () => void) {
  const picture = Object.assign(new Image(), { src: "/portrait/shapes.webp" });
  const [list] = await Promise.all([fetch("/portrait/beans.json").then((file) => file.json() as Promise<number[]>), picture.decode()]);
  signal.throwIfAborted(); // before the canvas is touched: another start may be using it already
  const beans = createBeans(list), painter = createPainter(canvas, list, picture), hero = canvas.parentElement!;
  let began = 0, frame = 0, moving = false, seen = "", pointer: Pointer | undefined;

  const paint = (now: number) => {
    frame = requestAnimationFrame(paint);
    began ||= now;
    const page = hero.getBoundingClientRect(), sheet = box.getBoundingClientRect(), from = canvas.getBoundingClientRect();
    const gather = Math.min((now - began) / FLY, 1), fall = clamp(-page.top / (page.height * 0.85));
    const view = { left: sheet.left - from.left, top: sheet.top - from.top, scale: sheet.width / WIDE, width: from.width, height: from.height };
    // Nothing is drawn when nothing changes.
    const next = [gather, fall, ...Object.values(view).map(Math.round), devicePixelRatio, pointer?.x, pointer?.y].join();
    if (next === seen && !moving) return;
    seen = next;
    moving = beans.place(view, gather, fall, pointer && { x: pointer.x - from.left, y: pointer.y - from.top });
    under.style.opacity = String(underneath(gather, fall));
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
