import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotals, clampDiscount, clampQuantity, lineTotal, type CartLine } from "./cart.ts";

const line = (over: Partial<CartLine>): CartLine => ({
  id: "a", name: "Shirt", detail: "M", price: 1000, quantity: 1, discount: 0, ...over,
});

test("a line total applies quantity, then discount", () => {
  assert.equal(lineTotal(line({ quantity: 3, discount: 10 })), 2700);
});

test("cart totals add up: subtotal - saved = total", () => {
  const totals = cartTotals([line({ quantity: 2 }), line({ price: 1495, discount: 15 })]);
  assert.deepEqual(totals, { subtotal: 3495, total: 3271, saved: 224 });
  assert.equal(totals.subtotal - totals.saved, totals.total);
});

test("typed values are kept within range", () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(500), 99);
  assert.equal(clampQuantity(Number.NaN), 1);
  assert.equal(clampDiscount(-5), 0);
  assert.equal(clampDiscount(140), 100);
});
