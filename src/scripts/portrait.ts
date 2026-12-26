/** Mahide, made of coffee beans. The beans move when they may. Without motion, scripts or WebGL, it is one still picture. */
export function portrait(moving: boolean) {
  const box = document.querySelector<HTMLElement>(".portrait"), under = box?.querySelector<HTMLElement>(".under"), canvas = document.querySelector<HTMLCanvasElement>(".beans canvas");
  if (!moving || !box || !under || !canvas) return; // without motion the style file shows the still picture
  const run = new AbortController();
  const showStill = (reason: unknown) => {
    if (run.signal.aborted) return;
    console.warn("The beans cannot move, so the portrait is a still picture.", reason);
    run.abort();
    box.dataset.still = "true";
  };
  import("@/portrait/start")
    .then(({ startPortrait }) => startPortrait(box, canvas, under, run.signal, () => showStill("The graphics were lost.")))
    .catch(showStill);
  return () => run.abort();
}
