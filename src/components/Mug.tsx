"use client";

import { useEffect, useRef, useState } from "react";

/** The 3D mug. It loads after the text, and the page works without it. */
export function Mug() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let stop: (() => void) | undefined, gone = false;
    import("@/mug/journey").then(({ startJourney }) => {
      if (!gone) stop = startJourney(canvas.current!, () => setState("ready"));
    }).catch((error: unknown) => {
      if (gone) return;
      console.warn("The 3D mug could not start, so the page is shown without it.", error);
      document.body.classList.add("still", "no-3d");
      setState("missing");
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <div className="stage" data-ready={state === "ready" || undefined}>
      <canvas ref={canvas} role="img" aria-label="A mug that turns and fills with cappuccino as you scroll" />
      {state === "loading" && <p className="warming">Warming up the mug</p>}
    </div>
  );
}
