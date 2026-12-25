import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createBeans, fade, leaves, TRIP, underneath, WIDE } from "./beans.ts";

const list = JSON.parse(readFileSync(new URL("../../public/portrait/beans.json", import.meta.url), "utf8")) as number[];
const view = { left: 700, top: 70, scale: 1.2, width: 1440, height: 1590 };
const close = (a: number, b: number, by = 1e-3) => assert.ok(Math.abs(a - b) < by, `${a} is not close to ${b}`);
/** One bean's x, y, size and how solid it is. */
const bean = (beans: ReturnType<typeof createBeans>, i: number) => [...beans.spots.subarray(i * 4, i * 4 + 4)] as [number, number, number, number];

test("every bean in the file lies on the sheet and has a colour and a shape", () => {
  assert.equal(list.length % 4, 0);
  for (let i = 0; i < list.length; i += 4) {
    assert.ok(list[i]! >= -300 && list[i]! <= WIDE * 10 + 300);
    assert.ok(list[i + 2]! >= 0 && list[i + 2]! <= 13);
    assert.ok(list[i + 3]! >= 0 && list[i + 3]! < 56);
  }
});

test("the beans land exactly on the portrait", () => {
  const beans = createBeans(list);
  beans.place(view, 1, 0);
  for (let i = 0; i < beans.count; i++) {
    const [x, y] = bean(beans, i);
    close(x, view.left + (list[i * 4]! / 10) * view.scale, 0.01);
    close(y, view.top + (list[i * 4 + 1]! / 10) * view.scale, 0.01);
  }
});

test("the portrait is solid at the chest, then fades smoothly to nothing", () => {
  assert.equal(fade(300), 1);
  assert.equal(fade(385), 1);
  close(fade(505), 0.5);
  assert.equal(fade(625), 0);
  for (let y = 385; y < 625; y += 5) assert.ok(fade(y) >= fade(y + 5));
});

test("nothing can be seen before the beans fly in, or after they have fallen", () => {
  const beans = createBeans(list);
  beans.place(view, 0, 0);
  for (let i = 0; i < beans.count; i++) assert.equal(bean(beans, i)[3], 0);
  beans.place(view, 1, 1);
  for (let i = 0; i < beans.count; i++) assert.equal(bean(beans, i)[3], 0);
  assert.equal(underneath(0.7, 0), 0);
  assert.equal(underneath(1, 0), 1);
  assert.equal(underneath(1, 0.2), 0);
});

test("a faded bean is solid again when it falls", () => {
  const low = [2500, 5800, 7, 0], beans = createBeans(low);
  beans.place(view, 1, 0);
  assert.ok(bean(beans, 0)[3] < 0.15);
  beans.place(view, 1, 0.6);
  close(bean(beans, 0)[3], 1);
});

test("beans make room for the pointer, then come home and rest", () => {
  const beans = createBeans([2500, 2000, 7, 0]), pointer = { x: view.left + 300 + 10, y: view.top + 240 };
  for (let i = 0; i < 60; i++) beans.place(view, 1, 0, pointer);
  assert.ok(bean(beans, 0)[0] < view.left + 300 - 20);
  let moving = true;
  for (let i = 0; i < 300 && moving; i++) moving = beans.place(view, 1, 0);
  assert.equal(moving, false);
  close(bean(beans, 0)[0], view.left + 300, 1);
});

test("a bean that has left for the mug is not drawn here, and the others stay where they are", () => {
  const beans = createBeans(list);
  for (const share of [0, 0.3, 0.6, 1]) {
    beans.place(view, 1, 0, undefined, share);
    for (let i = 0; i < beans.count; i++) {
      const [x, y, , solid] = bean(beans, i), low = list[i * 4 + 1]! / 10;
      close(y, view.top + low * view.scale, 0.01);
      close(x, view.left + (list[i * 4]! / 10) * view.scale, 0.01);
      if (leaves(low, i) < share) assert.equal(solid, 0);
      else if (low < 380) assert.ok(solid > 0.6);
    }
  }
});

test("the shirt leaves before the face, and every bean arrives before the pour ends", () => {
  assert.ok(leaves(590, 1) < leaves(200, 1));
  for (let i = 0; i < list.length / 4; i++) {
    const start = leaves(list[i * 4 + 1]! / 10, i);
    assert.ok(start >= 0 && start + TRIP <= 1);
  }
});
