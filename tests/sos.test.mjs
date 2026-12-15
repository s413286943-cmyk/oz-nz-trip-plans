import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { countriesOf, sosFor, telHref } from "../src/lib/sos.js";

const library = JSON.parse(readFileSync(new URL("../data/places.json", import.meta.url), "utf8"));

test("a route gets its countries' numbers in its own order, then the consular line", () => {
  const sos = sosFor(library, ["au", "nz", "au"]);
  assert.deepEqual(sos.groups.map((group) => group.country), ["au", "nz", ""]);
  assert.ok(sos.note.length > 0);
  assert.equal(sosFor(library, ["nz"]).groups[0].lines[0].number, "111");
  assert.equal(sosFor(library, ["au"]).groups[0].lines[0].number, "000");
});

test("a route somewhere the site has no numbers for shows no card", () => {
  assert.equal(sosFor(library, ["other"]), null);
  assert.equal(sosFor(library, []), null);
  assert.equal(sosFor({}, ["nz"]), null);
});

test("every number dials: digits only after tel:, the country code kept", () => {
  for (const group of library.sos.groups) {
    assert.ok(group.title && group.lines.length > 0);
    for (const line of group.lines) {
      assert.match(telHref(line.number), /^tel:\+?\d{3,}$/, line.number);
      assert.ok(line.label, line.number);
    }
  }
  assert.equal(telHref("0800 611 116"), "tel:0800611116");
  assert.equal(telHref("+86 10 12308"), "tel:+861012308");
});

test("the countries of a plan come from its days, first seen first", () => {
  assert.deepEqual(countriesOf([{ country: "au" }, { country: "nz" }, { country: "" }, { country: "au" }, {}]), ["au", "nz"]);
});
