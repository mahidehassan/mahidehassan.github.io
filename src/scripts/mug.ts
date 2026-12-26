import { wanted } from "@/lib/wanted";

const warming = Object.assign(document.createElement("p"), { className: "warming", textContent: "Warming up the mug" });

/** The 3D mug. It loads after the text, and the page works without it. Without motion it is one picture: the finished cappuccino at the end of the page. */
export function mug(moving: boolean) {
  const stage = document.querySelector<HTMLElement>(".stage"), canvas = stage?.querySelector("canvas");
  if (!stage || !canvas) return;
  canvas.setAttribute("aria-label", moving ? "A mug that turns and fills with cappuccino as you scroll" : "A mug of cappuccino with an M of cocoa on the foam");

  // Until one of these comes, the last one stays: a mug that starts again can be seen while it does.
  const show = (state: "loading" | "ready" | "missing") => {
    if (state === "ready") stage.dataset.ready = "true";
    else delete stage.dataset.ready;
    if (state !== "loading") warming.remove();
    else if (!warming.isConnected) stage.append(warming);
  };
  const run = new AbortController();
  import("@/mug/journey").then(async ({ startJourney }) => {
    await wanted(run.signal);
    run.signal.throwIfAborted();
    show("loading"); // until the first picture
    await startJourney(canvas, run.signal, moving);
    show("ready");
  }).catch((error: unknown) => {
    if (run.signal.aborted) return;
    run.abort();
    console.warn("The 3D mug could not start, so the page is shown without it.", error);
    document.body.classList.add("still", "no-3d");
    show("missing");
  });
  return () => run.abort();
}
