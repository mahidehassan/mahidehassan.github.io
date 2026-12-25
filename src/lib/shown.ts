/**
 * Done when the first text is on the screen. The graphics wait for it: on a first visit the browser may still be starting the graphics card,
 * and asking for it then would hold the text back. Browsers that cannot tell get one second.
 */
export const shown = () => new Promise<void>((done) => {
  setTimeout(done, 1000);
  if (!PerformanceObserver.supportedEntryTypes?.includes("paint")) return;
  const watch = new PerformanceObserver((list) => {
    if (!list.getEntriesByName("first-contentful-paint").length) return;
    watch.disconnect();
    done();
  });
  watch.observe({ type: "paint", buffered: true });
});
