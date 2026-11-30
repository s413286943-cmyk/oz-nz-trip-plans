import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { isDeepStrictEqual } from "node:util";

import { factsFor } from "../src/lib/stopFacts.js";

const read = (file) => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"));
const { steps } = read("stop-facts.json");
const nz = read("nz.json");
const blocks = nz.days.flatMap((day) => day.blocks);

describe("what is worth knowing at a step", () => {
  it("belongs to steps the route has, and every one of them shows on the route", () => {
    const shown = blocks.filter((block) => factsFor(block).length).map((block) => factsFor(block));
    for (const step of steps) assert.ok(shown.some((facts) => isDeepStrictEqual(facts, step.facts)), step.place);
    assert.ok(steps.length > 90);
  });

  it("tells places the route names twice apart", () => {
    const haymarket = blocks.filter((block) => block.place === "Haymarket");
    assert.deepEqual(haymarket.map((block) => factsFor(block).length > 0), [false, true]);
    const twice = blocks.filter((block) => block.place === "Bondi Beach");
    assert.equal(twice.length, 2);
    assert.notDeepEqual(factsFor(twice[0]), factsFor(twice[1]));
    assert.deepEqual(factsFor({ place: "Bondi Beach", activity: "别的安排" }), []);
  });

  it("goes by the place: a changed place has none, changed words keep them", () => {
    const step = blocks.find((block) => block.place === "Hooker Valley" || /Hooker/.test(block.place));
    assert.ok(factsFor(step).length);
    assert.equal(factsFor({ ...step, id: "other-1", activity: "改过的安排" }), factsFor(step));
    assert.deepEqual(factsFor({ ...step, place: "别处" }), []);
    for (const block of [undefined, null, {}, { place: null }]) assert.deepEqual(factsFor(block), []);
  });

  it("talks to nobody in particular and says each thing once", () => {
    const facts = steps.flatMap((step) => step.facts);
    for (const fact of facts) {
      assert.deepEqual(Object.keys(fact), ["kind", "title", "text"]);
      assert.doesNotMatch(fact.title + fact.text, /我|你|您/, fact.title);
    }
    assert.equal(new Set(facts.map((fact) => fact.text)).size, facts.length);
  });
});
