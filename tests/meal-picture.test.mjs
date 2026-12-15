import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { mealPicture, ownPicture } from "../src/lib/mealPicture.js";

const nz = JSON.parse(readFileSync(new URL("../data/nz.json", import.meta.url), "utf8"));

test("every booked meal of the reference route has a picture file of the site's own", () => {
  assert.ok(nz.dining.length > 0);
  for (const row of nz.dining) {
    assert.equal(row.imageUrl, `/nz/dining-${row.dayId}-${row.meal}.jpg`, row.place);
    assert.equal(mealPicture(row, nz.dining), row.imageUrl);
    assert.ok(existsSync(new URL(`../public${row.imageUrl}`, import.meta.url)), row.imageUrl);
  }
});

test("a copy made before meals had pictures gets the picture of the same place", () => {
  const [first] = nz.dining;
  const { imageUrl, ...old } = first;
  assert.equal(mealPicture(old, nz.dining), imageUrl);
  assert.equal(mealPicture({ ...old, dayId: "d99" }, nz.dining), imageUrl, "the day moved, the place is the same");
  assert.equal(mealPicture({ ...old, place: "换了一家" }, nz.dining), "");
});

test("only the site's own picture paths are shown", () => {
  for (const url of ["https://example.invalid/a.jpg", "//example.invalid/a.jpg", "/nz/../secret.jpg", "/nz/dining-d1-dinner.jpg?x=1", "javascript:alert(1)", "/nz/d01.jpg", 7, null]) {
    assert.equal(ownPicture(url), "", String(url));
    assert.equal(mealPicture({ dayId: "d1", meal: "dinner", place: "不在参考路线里", imageUrl: url }, nz.dining), "", String(url));
  }
  assert.equal(ownPicture("/nz/dining-d1-dinner.jpg"), "/nz/dining-d1-dinner.jpg");
});
