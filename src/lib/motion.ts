/**
 * Who decides about motion. `free`: the device does not ask for less, so everything moves. The others are for devices that do:
 * `ask` until the visitor chooses, then `on` or `off`. The choice is remembered for the next visit.
 * The script in src/layouts/Base.astro works this out before the first picture, with the same words.
 */
export type Motion = "free" | "ask" | "on" | "off";

/** A part of the page that starts with or without moving. It gives back what stops it. */
type Part = (moving: boolean) => (() => void) | void;

const less = matchMedia("(prefers-reduced-motion: reduce)");
const watchers: ((motion: Motion) => void)[] = [];
let choice: string | undefined; // also kept here, for browsers that store nothing

function read(): Motion {
  if (!less.matches) return "free";
  try {
    choice ??= localStorage.motion;
  } catch {}
  return choice === "on" || choice === "off" ? choice : "ask";
}
let motion = read();

const moves = (motion: Motion) => motion === "free" || motion === "on";

/** Puts the answer on the body, for the style files. Without 3D the page stays still. */
function show() {
  const now = read(), { body } = document;
  body.dataset.motion = now;
  body.classList.toggle("still", !moves(now) || body.classList.contains("no-3d"));
}

function tell() {
  const now = read();
  if (now === motion) return;
  motion = now;
  for (const watcher of watchers) watcher(now);
}

less.addEventListener("change", () => { show(); tell(); });

/** The page gets longer or shorter, so it is scrolled to keep `from` in the same place on the screen. Only then the parts of the page hear about it. */
export function chooseMotion(next: "on" | "off", from: Element) {
  choice = next;
  try {
    localStorage.motion = next;
  } catch {}
  const before = from.getBoundingClientRect().top;
  show();
  scrollBy({ top: from.getBoundingClientRect().top - before, behavior: "instant" });
  tell();
}

/** Calls `watcher` with the answer now, and again each time it changes. */
export function watchMotion(watcher: (motion: Motion) => void) {
  watchers.push(watcher);
  watcher(motion);
}

/** Starts the parts in this order, and again when moving is switched on or off. All of them stop before the first one starts, because they share the scroll and the beans. */
export function run(...parts: Part[]) {
  let moving: boolean | undefined, stops: ReturnType<Part>[] = [];
  watchMotion((motion) => {
    if (moves(motion) === moving) return;
    moving = moves(motion);
    for (const stop of stops) stop?.();
    stops = parts.map((start) => start(moves(motion)));
  });
}
