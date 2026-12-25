import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TRIP } from "../portrait/beans.ts";
import { fallingBeans, firstSeen, flight, inTheAir } from "./pour.ts";
import { COFFEE, FLOOR, insideAt, MIDDLE, outsideAt, TALL, type Point3 } from "./shape.ts";

const list = JSON.parse(readFileSync(new URL("../../public/portrait/beans.json", import.meta.url), "utf8")) as number[];
const beans = fallingBeans(list), mouth = TALL - MIDDLE + 0.3;

test("no bean is lost between the portrait and the mug", () => {
  assert.equal(beans.length, list.length / 4);
  assert.deepEqual(inTheAir(beans, 0), { landed: 0, left: 0 });
  assert.deepEqual(inTheAir(beans, 1.001), { landed: beans.length, left: beans.length });
  for (let fall = 0; fall <= 1; fall += 0.05) {
    const { landed, left } = inTheAir(beans, fall);
    beans.forEach(({ start }, i) => {
      assert.equal(i < left, start < fall);
      assert.equal(i < landed, start < fall - TRIP);
    });
  }
});

test("the pile lies inside the mug and under the coffee", () => {
  for (const { rest: [x, up, z] } of beans) {
    assert.ok(Math.hypot(x, z) < insideAt(FLOOR + up) - 0.04);
    assert.ok(up > 0 && FLOOR + up < COFFEE - 0.1);
  }
  assert.ok(firstSeen(beans) > 0 && firstSeen(beans) < beans.length);
});

test("a bean starts in the portrait and ends where it rests", () => {
  const home: Point3 = [2, 0.3, 0], rest: Point3 = [0.2, -0.4, 0.1];
  for (const bean of beans.slice(0, 50)) {
    flight(bean, 0, home, mouth, rest).forEach((n, i) => assert.ok(Math.abs(n - home[i]!) < 1e-9));
    flight(bean, 1, home, mouth, rest).forEach((n, i) => assert.ok(Math.abs(n - rest[i]!) < 1e-9));
  }
});

test("no bean goes through the wall of the mug, wherever it starts", () => {
  const top = TALL - MIDDLE;
  for (const high of [-1.2, -0.3, 0.5, 1.5, 3]) for (const bean of beans.filter((_, i) => i % 9 === 0)) {
    const home: Point3 = [1.6 + bean.luck[2] * 2, high, 0], rest: Point3 = [bean.rest[0], bean.rest[1] + FLOOR - MIDDLE, bean.rest[2]];
    for (let trip = 0; trip <= 1; trip += 0.02) {
      const [x, y, z] = flight(bean, trip, home, mouth, rest), out = Math.hypot(x, z);
      if (y < top && y > -MIDDLE) assert.ok(out < insideAt(y + MIDDLE) || out > outsideAt(y + MIDDLE), `in the wall at ${trip.toFixed(2)}, from ${high}`);
    }
  }
});
