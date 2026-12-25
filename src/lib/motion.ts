import { useSyncExternalStore } from "react";

/**
 * Who decides about motion. `free`: the device does not ask for less, so everything moves. The others are for devices that do:
 * `ask` until the visitor chooses, then `on` or `off`. The choice is remembered for the next visit.
 * The script in src/app/layout.tsx works this out before the first picture, with the same words.
 */
export type Motion = "free" | "ask" | "on" | "off";

const less = () => matchMedia("(prefers-reduced-motion: reduce)");
const watchers = new Set<() => void>();
let choice: string | undefined; // also kept here, for browsers that store nothing

function read(): Motion {
  if (!less().matches) return "free";
  try {
    choice ??= localStorage.motion;
  } catch {}
  return choice === "on" || choice === "off" ? choice : "ask";
}

export const moves = (motion: Motion | undefined) => motion === "free" || motion === "on";

/** Puts the answer on the body, for the style files. Without 3D the page stays still. */
function show() {
  const motion = read(), { body } = document;
  body.dataset.motion = motion;
  body.classList.toggle("still", !moves(motion) || body.classList.contains("no-3d"));
  for (const tell of watchers) tell();
}

/** The page gets longer or shorter, so it is scrolled to keep `from` in the same place on the screen. */
export function chooseMotion(next: "on" | "off", from: Element) {
  choice = next;
  try {
    localStorage.motion = next;
  } catch {}
  const before = from.getBoundingClientRect().top;
  show();
  if (from.isConnected) scrollBy({ top: from.getBoundingClientRect().top - before, behavior: "instant" });
}

function watch(tell: () => void) {
  const device = less();
  watchers.add(tell);
  device.addEventListener("change", show);
  return () => {
    watchers.delete(tell);
    device.removeEventListener("change", show);
  };
}

/** Undefined until the page is running in the browser. */
export const useMotion = () => useSyncExternalStore<Motion | undefined>(watch, read, () => undefined);
