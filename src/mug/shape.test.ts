import assert from "node:assert/strict";
import { test } from "node:test";
import { COFFEE, FALL, FLOOR, foamAt, foamBulge, FULL, grains, HANDLE, HANDLE_THICK, HEAP, insideAt, levelEdge, outsideAt, pourPoint, pourWidth, RIM, TALL, toMug, toRoom, type Point3 } from "./shape.ts";
import { startState } from "./state.ts";

const close = (a: number, b: number, by = 1e-3) => assert.ok(Math.abs(a - b) < by, `${a} is not close to ${b}`);
const degrees = (n: number) => (n * Math.PI) / 180;

test("the state has every value the approved wireframe animates", () => {
  assert.deepEqual(Object.keys(startState()).sort(), [
    "beans", "cocoa", "fall", "flip", "foam", "hop", "lap", "lean", "level", "milkHead", "milkTail",
    "mix", "ring", "sky", "spin", "steam", "tilt", "toward", "view", "waterHead", "waterTail", "white", "x",
  ]);
});

test("the mug has the proportions of the picture", () => {
  close(TALL / (2 * RIM), 1.06, 0.03);
  // Height above the base and half the width, both as a share of the rim's width. Read from the picture.
  for (const [high, wide] of [[0.96, 0.494], [0.74, 0.479], [0.61, 0.451], [0.47, 0.424], [0.3, 0.382], [0.165, 0.326]] as const)
    close(outsideAt(high * 2 * RIM) / (2 * RIM), wide, 0.02);
  close((Math.max(...HANDLE.map(([x]) => x)) + HANDLE_THICK) / (2 * RIM), 0.737, 0.02);
});

test("the wall is never thinner than a real mug's", () => {
  for (let y = FLOOR; y <= TALL; y += 0.02) assert.ok(outsideAt(y) - insideAt(y) > 0.05, `too thin at ${y.toFixed(2)}`);
});

test("turning a point into the mug and back changes nothing", () => {
  const pose = { roll: degrees(-12), nod: degrees(8) }, point: Point3 = [0.3, 1.1, -0.2];
  toMug(toRoom(point, pose), pose).forEach((n, i) => close(n, point[i]!));
});

for (const lean of [0, 12, 30]) {
  test(`the drink stays level and inside the wall at ${lean} degrees`, () => {
    const pose = { roll: degrees(-lean), nod: 0 }, { centre, reach } = levelEdge(0.8, pose, 72);
    reach.forEach((r, i) => {
      const a = (i / 72) * Math.PI * 2;
      const [x, y, z] = toMug([centre[0] + r * Math.cos(a), centre[1], centre[2] + r * Math.sin(a)], pose);
      close(Math.hypot(x, z), insideAt(y));
      assert.ok(y > FLOOR && y < TALL);
    });
  });
}

test("a full mug does not spill at the tilt used while pouring", () => {
  const pose = { roll: degrees(-7.8), nod: degrees(5) }, { centre, reach } = levelEdge(1.38, pose, 72);
  reach.forEach((r, i) => {
    const a = (i / 72) * Math.PI * 2;
    assert.ok(toMug([centre[0] + r * Math.cos(a), centre[1], centre[2] + r * Math.sin(a)], pose)[1] < TALL - 0.05);
  });
  assert.ok(FULL < TALL);
});

test("the coffee is one part to two and a half parts milk and foam", () => {
  const filled = (to: number) => { let sum = 0; for (let y = FLOOR; y < to; y += 0.001) sum += insideAt(y) ** 2; return sum; };
  close((filled(FULL) - filled(COFFEE)) / filled(COFFEE), 2.5, 0.05);
});

test("the foam is piled above the rim, keeps out of the wall and is gentle under the letter", () => {
  assert.ok(FULL + HEAP * foamAt(0, 0) > TALL + 0.1);
  for (let a = 0; a < 2 * Math.PI; a += 0.1) {
    close(foamAt(1, a), 0);
    for (let part = 0.02; part <= 1; part += 0.005) {
      const up = HEAP * foamAt(part, a), y = FULL + up, r = insideAt(FULL) * part * foamBulge(up);
      if (y < TALL) assert.ok(r <= insideAt(FULL) + 0.012, `in the wall at ${y.toFixed(2)}`);
      assert.ok(r < RIM, `over the edge at ${y.toFixed(2)}`);
    }
    assert.ok(foamAt(0.75, a) > 0.65);
  }
});

test("a pour starts at the top, ends in the mug, always falls and gets thinner", () => {
  const from: Point3 = [1.35, 5, 0], to: Point3 = [0, 0.5, 0.05];
  assert.deepEqual(pourPoint(from, to, 0), from);
  pourPoint(from, to, 1).forEach((n, i) => close(n, to[i]!));
  for (let t = 0.05; t <= 1; t += 0.05) {
    assert.ok(pourPoint(from, to, t)[1] < pourPoint(from, to, t - 0.05)[1]);
    assert.ok(pourWidth(t) <= pourWidth(t - 0.05));
  }
});

test("all the cocoa of a shake lands before the next one starts, inside the mug", () => {
  grains(40).forEach((g) => {
    assert.ok(g.wait + FALL <= 1);
    assert.ok(Math.hypot(g.x, g.z) < insideAt(FULL) - 0.05);
  });
});
