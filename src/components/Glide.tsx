"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { moves, useMotion } from "@/lib/motion";

// A long trip from the menu starts and lands softly.
const trip = { duration: 1.4, easing: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) };

/**
 * The page glides after the mouse wheel, the keys and the menu instead of jumping. Fingers keep the phone's own scrolling, which already glides.
 * Like all motion here it stops when a device asks for less, until the visitor switches motion on.
 */
export function Glide() {
  const moving = moves(useMotion());
  useEffect(() => {
    if (!moving) return;
    const lenis = new Lenis({ lerp: 0.1, smoothKeyboard: true, anchors: trip, respectReducedMotion: false });
    // This starts before the mug and the portrait do, so in every frame the page moves first and they are drawn where it now is.
    let frame = requestAnimationFrame(function move(now) {
      lenis.raf(now);
      frame = requestAnimationFrame(move);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [moving]);
  return null;
}
