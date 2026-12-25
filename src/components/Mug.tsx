"use client";

import { useEffect, useRef, useState } from "react";
import { moves, useMotion } from "@/lib/motion";

/** The 3D mug. It loads after the text, and the page works without it. Without motion it is one picture: the finished cappuccino at the end of the page. */
export function Mug() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const motion = useMotion(), moving = motion && moves(motion);

  useEffect(() => {
    if (moving === undefined) return;
    setState("loading"); // after a change, until the first new picture
    const run = new AbortController();
    import("@/mug/journey").then(async ({ startJourney }) => {
      run.signal.throwIfAborted();
      await startJourney(canvas.current!, run.signal, moving);
      setState("ready");
    }).catch((error: unknown) => {
      if (run.signal.aborted) return;
      run.abort();
      console.warn("The 3D mug could not start, so the page is shown without it.", error);
      document.body.classList.add("still", "no-3d");
      setState("missing");
    });
    return () => run.abort();
  }, [moving]);

  return (
    <div className="stage" data-ready={state === "ready" || undefined}>
      <canvas ref={canvas} role="img" aria-label={moving === false ? "A mug of cappuccino with an M of cocoa on the foam" : "A mug that turns and fills with cappuccino as you scroll"} />
      {state === "loading" && <p className="warming">Warming up the mug</p>}
    </div>
  );
}
