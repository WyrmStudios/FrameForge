// Run with: node --experimental-strip-types --test src/completionist/topBar.test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { progressText } from "./topBar.ts";
import type { MasteryCounts } from "../types/mastery.ts";

const counts = (patch: Partial<MasteryCounts> = {}): MasteryCounts =>
  ({ total: 1343, mastered: 838, partial: 20, missing: 485, unknown: 0, unobtainable: 7, ...patch });

test("the progress line carries mastered over total and hides unobtainable", () => {
  const line = progressText(counts(), "All");
  assert.equal(line.text, "All 838 / 1343 mastered");
  assert.equal(line.title, "All: 838 mastered, 20 partial, 485 missing");
});

test("the progress line adds unknown only when above zero", () => {
  const line = progressText(counts({ unknown: 265 }), "All");
  assert.equal(line.text, "All 838 / 1343 mastered · 265 unknown");
  assert.equal(line.title, "All: 838 mastered, 20 partial, 485 missing, 265 unknown");
});
