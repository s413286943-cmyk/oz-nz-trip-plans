import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { FEEDBACK_URL } from "../src/lib/feedback.js";

const root = new URL("..", import.meta.url).pathname;
const read = (file) => readFileSync(`${root}${file}`, "utf8");

describe("the 提意见 link", () => {
  it("is the bare 金数据 form address: nothing from a plan can travel with it", () => {
    const url = new URL(FEEDBACK_URL);
    assert.equal(url.protocol, "https:");
    assert.match(url.hostname, /\.jsjform\.com$/);
    assert.equal(url.search, "");
    assert.equal(url.hash, "");
  });

  it("opens in a new tab without telling the form which page sent the reader", () => {
    const link = read("src/components/FeedbackLink.jsx");
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
    assert.match(link, /href=\{FEEDBACK_URL\}/);
  });

  it("is at the foot of every kind of page", () => {
    for (const file of ["src/app/page.jsx", "src/components/TripFrame.jsx", "src/app/plan/page.jsx", "src/app/method/page.jsx"]) {
      assert.match(read(file), /<FeedbackLink \/>/, file);
    }
  });
});
