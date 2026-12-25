import { shown } from "./shown.ts";

/** True when the processor has to draw the 3D, because the computer has no graphics card. Browsers that keep the name to themselves count as having one. */
function slow() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false; // the mug finds this out by itself
  const named = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}

/**
 * Done when it is time to make the 3D mug. A graphics card makes it at once, so it is ready before the first scroll.
 * Without one it takes seconds and would hold up the whole page, so it waits for the first sign that the visitor is about to scroll.
 */
export async function wanted(signal: AbortSignal) {
  await shown();
  if (signal.aborted || scrollY > 0 || location.hash || !slow()) return;
  await new Promise<void>((done) => {
    const heard = new AbortController();
    const go = () => { heard.abort(); done(); };
    for (const sign of ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"]) addEventListener(sign, go, { passive: true, signal: heard.signal });
    signal.addEventListener("abort", go, { once: true });
  });
}
