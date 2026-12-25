"use client";

import { useEffect, useRef, useState } from "react";

/** The 3D mug. It loads after the text, and the page works without it. */
export function Mug() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    const run = new AbortController();
    import("@/mug/journey").then(async ({ startJourney }) => {
      run.signal.throwIfAborted();
      await startJourney(canvas.current!, run.signal);
      setState("ready");
    }).catch((error: unknown) => {
      if (run.signal.aborted) return;
      run.abort();
      console.warn("The 3D mug could not start, so the page is shown without it.", error);
      document.body.classList.add("still", "no-3d");
      setState("missing");
    });
    return () => run.abort();
  }, []);

  return (
    <div className="stage" data-ready={state === "ready" || undefined}>
      <canvas ref={canvas} role="img" aria-label="A mug that turns and fills with cappuccino as you scroll" />
      {state === "loading" && <p className="warming">Warming up the mug</p>}
    </div>
  );
}
