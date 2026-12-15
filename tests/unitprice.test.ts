import { test } from "node:test";
import assert from "node:assert/strict";

import { parseQuantity, parseEntry, ParseError } from "../src/parse.ts";
import { rank, savingPercent, DimensionError } from "../src/compare.ts";

test("reads metric masses", () => {
  assert.equal(parseQuantity("500g").base, 500);
  assert.equal(parseQuantity("1kg").base, 1000);
  assert.equal(parseQuantity("750 mg").base, 0.75);
});

test("reads imperial masses", () => {
  const pound = parseQuantity("1lb");
  assert.equal(pound.dimension, "mass");
  assert.ok(Math.abs(pound.base - 453.59237) < 1e-6);
});

test("reads volumes", () => {
  assert.equal(parseQuantity("1.5L").base, 1500);
  assert.equal(parseQuantity("750ml").dimension, "volume");
});

test("rejects unknown units", () => {
  assert.throws(() => parseQuantity("2 stone"), ParseError);
});

test("splits size and price", () => {
  const entry = parseEntry("500g:2.49");
  assert.equal(entry.price, 2.49);
  assert.equal(entry.quantity.base, 500);
});

test("rejects a bad price", () => {
  assert.throws(() => parseEntry("500g:free"), ParseError);
});

test("ranks by unit price", () => {
  const rows = rank([
    { raw: "500g:2.49", ...parseEntry("500g:2.49") },
    { raw: "1kg:4.20", ...parseEntry("1kg:4.20") },
  ]);
  assert.equal(rows[0].quantity.label, "1 kg");
  assert.ok(savingPercent(rows[0], rows[1]) > 15);
});

test("refuses mixed dimensions", () => {
  assert.throws(
    () =>
      rank([
        { raw: "1kg:4.20", ...parseEntry("1kg:4.20") },
        { raw: "1l:1.10", ...parseEntry("1l:1.10") },
      ]),
    DimensionError,
  );
});
