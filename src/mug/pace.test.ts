import assert from "node:assert/strict";
import { test } from "node:test";
import { watchPace } from "./pace.ts";

/** Runs 400 pictures on a computer that needs `cost(sharpness)` milliseconds for each. */
const run = (cost: (sharpness: number) => number) => {
  const pace = watchPace();
  let sharpness = 1;
  for (let i = 0; i < 400; i++) sharpness = pace(cost(sharpness));
  return sharpness;
};

test("a quick computer keeps full sharpness", () => assert.equal(run(() => 16.7), 1));

test("a slow computer gets just enough less", () => {
  assert.equal(run((sharpness) => 34 * sharpness ** 2), 0.75);
  assert.equal(run((sharpness) => 50 * sharpness ** 2), 0.55);
});

test("full sharpness comes back when less does not help, for example on Remote Desktop", () => assert.equal(run(() => 33), 1));

test("pauses are not counted as slow pictures", () => assert.equal(run(() => 400), 1));
