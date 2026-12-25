"use client";

import { useEffect, useRef, useState } from "react";
import { moves, useMotion } from "@/lib/motion";
import { wanted } from "@/lib/wanted";

/** The 3D mug. It loads after the text, and the page works without it. Without motion it is one picture: the finished cappuccino at the end of the page. */
export function Mug() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"waiting" | "loading" | "ready" | "missing">("waiting");
  const motion = useMotion(), moving = motion && moves(motion);

  useEffect(() => {
    if (moving === undefined) return;
    const run = new AbortController();
    import("@/mug/journey").then(async ({ startJourney }) => {
      await wanted(run.signal);
      run.signal.throwIfAborted();
      setState("loading"); // until the first picture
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
