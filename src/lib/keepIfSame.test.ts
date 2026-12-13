// Run with: node --experimental-strip-types --test src/lib/keepIfSame.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { keepIfSame } from "./keepIfSame.ts";

test("a repeated payload keeps the previous object and a changed one replaces it", () => {
  const prev = { a: { total: 1 } };
  assert.equal(keepIfSame(prev, { a: { total: 1 } }), prev);
  const next = { a: { total: 2 } };
  assert.equal(keepIfSame(prev, next), next);
});

test("array payloads are compared the same way", () => {
  const prev = [1, 2, 3];
  assert.equal(keepIfSame(prev, [1, 2, 3]), prev);
  const next = [1, 2, 4];
  assert.equal(keepIfSame(prev, next), next);
});
