"use client";

import { useEffect, useRef, useState } from "react";
import { portrait } from "@/content/home";
import { Picture } from "./Picture";

/** Mahide, made of coffee beans. The beans move when they can. Without scripts, without WebGL, or with animations turned off, it is one still picture. */
export function Portrait() {
  const box = useRef<HTMLDivElement>(null), under = useRef<HTMLImageElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the style file shows the still picture
    const run = new AbortController();
    const showStill = (reason: unknown) => {
      if (run.signal.aborted) return;
      console.warn("The beans cannot move, so the portrait is a still picture.", reason);
      run.abort();
      setStill(true);
    };
    import("@/portrait/start")
      .then(({ startPortrait }) => startPortrait(box.current!, canvas.current!, under.current!, run.signal, () => showStill("The graphics were lost.")))
      .catch(showStill);
    return () => run.abort();
  }, []);

  return (
    <>
      <div ref={box} className="portrait" role="img" aria-label={portrait.alt} data-still={still || undefined}>
        <Picture figure={{ ...portrait, alt: "" }} sizes="(max-width: 48rem) 60vw, 40vw" className="whole" />
        <img ref={under} className="under" src="/portrait/under.webp" alt="" width={1000} height={1200} loading="lazy" />
      </div>
      <canvas ref={canvas} className="beans" aria-hidden="true" />
    </>
  );
}
