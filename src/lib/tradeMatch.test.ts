// Run with: node --experimental-strip-types --test src/lib/tradeMatch.test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { matchOrder } from "./tradeMatch.ts";

const orders = [
  { name: "Continuity", rank: 0 },
  { name: "Primed Continuity", rank: 10 },
  { name: "Arcane Energize", rank: 5 },
  { name: "Arcane Energize", rank: 0 },
  { name: "Burston Prime Set" },
];
const find = (item: string) => matchOrder(orders, item, o => o.name);

test("a sold item only matches the listing with its exact name", () => {
  assert.equal(find("Primed Continuity (R10)"), orders[1]);
  assert.equal(find("Primed Flow (R10)"), undefined);
  assert.equal(find("burston prime set"), orders[4]);
});

test("the rank picks between two listings of one item", () => {
  assert.equal(find("Arcane Energize (rank 0)"), orders[3]);
  assert.equal(find("Arcane Energize (R5)"), orders[2]);
  assert.equal(find("Arcane Energize (R3)"), undefined);
});
