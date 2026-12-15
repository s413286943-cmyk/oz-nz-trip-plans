import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { estimateOwnBudget, composePlan, presetStops } from "../src/lib/compose.js";
import { PIE_KINDS, amountIn, kindOf, pieSlices, piesByCurrency, shareText } from "../src/lib/pie.js";

const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
const css = readFileSync(new URL("../src/styles/share.css", import.meta.url), "utf8");

test("every kind of spending has a colour on the dark pages, on the light ones and on the PDF sheet", () => {
  for (const kind of PIE_KINDS) {
    assert.equal(css.split(`--pie-${kind}:`).length - 1, 3, kind);
  }
});

test("a row finds its slice by its id, or by its name when it only has one", () => {
  assert.equal(kindOf("lodging"), "lodging");
  assert.equal(kindOf("insurance", "租车全险"), "car");
  assert.equal(kindOf("food", "吃喝"), "dining");
  assert.equal(kindOf("", "交通（含油费）"), "transport");
  assert.equal(kindOf("", "门票（野生动物园）"), "activity");
  assert.equal(kindOf("", "住宿两晚"), "lodging");
  assert.equal(kindOf("", "超市"), "groceries");
  assert.equal(kindOf("", "别的什么"), "other");
});

test("amounts are read out of the 2026 tables", () => {
  assert.equal(amountIn("≈ ¥26,941"), 26941);
  assert.equal(amountIn("¥36,640"), 36640);
  assert.equal(amountIn("—"), 0);
});

test("slices fill the ring, skip empty rows and merge rows of one kind", () => {
  const slices = pieSlices([
    { id: "flight", label: "机票", amount: 300 },
    { id: "car", label: "租车", amount: 60 },
    { id: "insurance", label: "租车全险", amount: 40 },
    { id: "activity", label: "门票和活动", amount: 0 },
    { id: "lodging", label: "住宿", amount: 600 },
  ]);
  assert.deepEqual(slices.map((slice) => [slice.kind, slice.label, slice.amount]), [["flight", "机票", 300], ["car", "租车、租车全险", 100], ["lodging", "住宿", 600]]);
  assert.equal(slices[0].start, 0);
  assert.ok(Math.abs(slices.at(-1).end - Math.PI * 2) < 1e-9);
  assert.ok(Math.abs(slices.reduce((sum, slice) => sum + slice.share, 0) - 1) < 1e-9);
  assert.deepEqual(pieSlices([{ id: "flight", label: "机票", amount: 0 }]), []);
});

test("shares read as whole percentages without rounding a sliver away", () => {
  assert.equal(shareText(0.336), "34%");
  assert.equal(shareText(0.004), "<1%");
  assert.equal(shareText(0.996), ">99%");
  assert.equal(shareText(1), "100%");
});

test("the New Zealand costs make one chart per currency whose slices add up to the totals", () => {
  const costs = read("data/nz-costs.json");
  const pies = piesByCurrency(costs.categories.map((row) => ({ id: row.category, label: row.label, amounts: row.amounts })), Object.keys(costs.totals));
  assert.deepEqual(pies.map((pie) => pie.currency), Object.keys(costs.totals));
  for (const pie of pies) {
    assert.ok(Math.abs(pie.total - costs.totals[pie.currency]) < 0.01, pie.currency);
    assert.ok(pie.slices.every((slice) => slice.kind !== "other"), "each category has its own colour");
  }
});

test("both look-back tables turn into slices of their own kinds", () => {
  for (const file of ["data/au2026-retro.json", "data/gor-retro.json"]) {
    const rows = read(file).costs.rows;
    const slices = pieSlices(rows.map(([label, value]) => ({ id: "", label, amount: amountIn(value) })));
    assert.equal(slices.length, rows.length, `${file}: no two rows share a slice`);
    assert.ok(slices.every((slice) => slice.amount > 0));
    assert.ok(slices.filter((slice) => slice.kind === "other").length <= 1, file);
  }
});

test("a plan's budget charts follow its lines, the car with its cover in one slice", () => {
  const library = read("data/places.json");
  const sources = { nz: read("data/nz.json"), au2026: read("data/au2026.json"), tea: read("data/nz-te-anau.json") };
  const route = { stops: presetStops(library, "nz"), startDate: "", adults: 2, children: 0, rooms: 1, cars: 1, pace: "ours" };
  const plan = composePlan(library, sources, route);
  const budget = estimateOwnBudget(library, plan, { adults: 2, children: 0, rooms: 1, cars: 1 }, {});
  const pies = piesByCurrency(budget.lines.map((line) => ({ id: line.kind, label: line.label, amounts: line.amounts })), Object.keys(budget.totals));
  for (const pie of pies) assert.ok(Math.abs(pie.total - budget.totals[pie.currency]) < 0.01, pie.currency);
  const yuan = pies.find((pie) => pie.currency === "CNY");
  assert.ok(yuan.slices.some((slice) => slice.kind === "dining"));
  assert.equal(pies.flatMap((pie) => pie.slices).filter((slice) => slice.kind === "other").length, 0);
});
