import assert from "node:assert/strict";
import { test } from "node:test";
import { opening, service, total } from "./service.ts";
import { lampPower, track, trackVec } from "./stage.ts";

test("track holds at the ends and interpolates between keys", () => {
  const keys: [number, number][] = [[1, 10], [2, 20]];
  assert.deepEqual([0, 1, 1.5, 2, 9].map((t) => track(keys, t)), [10, 10, 15, 20, 20]);
  assert.deepEqual(trackVec([[0, [0, 2, 4]], [1, [2, 4, 0]]], 0.5), [1, 3, 2]);
});

test("every lamp is dark in the problem scene and lit after the transformation", () => {
  for (let i = 0; i < 8; i++) {
    assert.ok(lampPower(i, 1.6) < 0.1);
    assert.equal(lampPower(i, 3), 1);
  }
});

test("an order goes from the cart to served, and an empty cart sends nothing", () => {
  assert.equal(service(opening, { type: "order" }), opening);
  let s = service(opening, { type: "change", dish: "thali", by: 1 });
  assert.equal(total(s.cart), 320);
  s = service(s, { type: "order" });
  assert.deepEqual(s.cart, {});
  for (const status of ["cooking", "ready", "served", "served"]) {
    s = service(s, { type: "advance", id: 43 });
    assert.equal(s.orders.at(-1)?.status, status);
  }
});

test("cart quantity stays between 0 and 9", () => {
  assert.equal(service(opening, { type: "change", dish: "dosa", by: -1 }).cart.dosa, 0);
  assert.equal(service({ ...opening, cart: { dosa: 9 } }, { type: "change", dish: "dosa", by: 1 }).cart.dosa, 9);
});
