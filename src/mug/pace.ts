const SHARPNESS = [1, 0.75, 0.55];
const SLOW = 24; // milliseconds between pictures. Under about 42 a second, scrolling starts to feel rough.
const ENOUGH = 40; // pictures to look at before deciding

/**
 * Give it the time between each two pictures in a row and it answers how sharp the next one should be, from 1 down.
 * It goes back to full sharpness if less did not help: then the screen itself is the limit, not the graphics.
 */
export function watchPace() {
  let level = 0, settled = false, before = 0, times: number[] = [];
  return (time: number) => {
    if (settled || time > 250) return SHARPNESS[level]!; // that long a gap is a pause, not a slow picture
    times.push(time);
    if (times.length < ENOUGH) return SHARPNESS[level]!;
    const typical = times.sort((a, b) => a - b)[ENOUGH / 2]!;
    times = [];
    if (typical <= SLOW) before = 0;
    else if (before && typical > before * 0.85) {
      level = 0;
      settled = true;
    } else if (level < SHARPNESS.length - 1) {
      before = typical;
      level++;
    } else settled = true;
    return SHARPNESS[level]!;
  };
}
