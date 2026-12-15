import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { composePlan, estimateOwnBudget, ownTimeline, presetStops } from "../src/lib/compose.js";
import { tripToMarkdown } from "../src/lib/markdown.js";
import { DOC_PARTS, budgetPart, checklistPart, dayRows } from "../src/lib/planDocument.js";

const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
const library = read("data/places.json");
const sources = { nz: read("data/nz.json"), au2026: read("data/au2026.json"), tea: read("data/nz-te-anau.json") };
const make = (startDate = "2030-06-18", extra = {}) => {
  const plan = composePlan(library, sources, { stops: presetStops(library, "nz"), startDate, adults: 3, children: 0, rooms: 2, cars: 1, pace: "ours" });
  return { ...plan, ...extra };
};

test("the document has the four parts the page offers", () => {
  assert.deepEqual(DOC_PARTS.map((part) => part.id), ["days", "budget", "prep", "sos"]);
});

test("the table at the front has one line per day, with its date when the plan has one", () => {
  const dated = make();
  const rows = dayRows(dated.days);
  assert.equal(rows.length, dated.days.length);
  assert.deepEqual(rows.map((row) => row.number), dated.days.map((_, index) => String(index + 1)));
  assert.match(rows[0].date, /^6月18日 /);
  assert.ok(rows.every((row) => row.title));
  assert.ok(dayRows(make("").days).every((row) => row.date === ""));
  assert.equal(rows.at(-1).base, "", "nowhere to sleep on the way home");
  const driving = dated.days.find((day) => day.drive);
  const { transport, ...bare } = driving;
  void transport;
  assert.equal(dayRows([bare])[0].way, "当天开车", "a driving day whose file lost its transport line still gets a row");
});

test("the budget is the budget page's, with the amounts typed in", () => {
  const plain = make();
  const party = { adults: 3, children: 0, rooms: 2, cars: 1 };
  const own = estimateOwnBudget(library, plain, party, {});
  const part = budgetPart(library, plain);
  assert.equal(part.lines.length, own.lines.length);
  assert.match(part.intro, /3 个人、2 间房、1 辆车（开车 \d+ 天）/);
  const noCar = composePlan(library, sources, { stops: presetStops(library, "nz").slice(0, 1), startDate: "", adults: 2, children: 0, rooms: 1, cars: 1, pace: "ours" });
  assert.ok(!noCar.days.some((day) => day.car));
  assert.doesNotMatch(budgetPart(library, noCar).intro, /辆车/, "no car is counted where nothing is driven");
  assert.equal(part.lines[0].amount, "¥34,440");
  for (const pie of part.pies) assert.ok(Math.abs(pie.total - own.totals[pie.currency]) < 0.01);
  const typed = budgetPart(library, { ...plain, plan: { ...plain.plan, budget: { food: { CNY: 9000 } } } });
  const food = typed.lines.find((line) => line.kind === "food");
  assert.equal(food.amount, "¥9,000");
  assert.equal(food.edited, true);
  assert.notEqual(typed.totals[0].amount, part.totals[0].amount);
});

test("the checklist is the checklist page's: same ids, ticks kept, removed items gone, added ones last", () => {
  const plain = make();
  const timeline = ownTimeline(library, plain, "2030-06-18", "2030-04-03");
  const [first, second] = timeline;
  const prep = { hidden: [`plan:${second.id}`], added: [{ id: "mine-1", title: "换一点外币现金", detail: "" }] };
  const part = checklistPart(library, plain, { prep, checks: { [`plan:${first.id}`]: true, "mine-1": true }, today: "2030-04-03" });
  const all = part.groups.flatMap((group) => group.items);
  assert.equal(part.total, all.length);
  assert.equal(all.length, timeline.length - 1 + (plain.todos || []).length + 1);
  assert.equal(part.done, 2);
  assert.ok(!all.some((item) => item.id === `plan:${second.id}`));
  assert.equal(part.groups.at(-1).id, "mine");
  assert.equal(all.find((item) => item.id === `plan:${first.id}`).done, true);
  assert.match(part.hint, /6\/18/);
  const forDay = timeline.find((item) => item.day && item.due && item.id !== second.id);
  assert.equal(all.find((item) => item.id === `plan:${forDay.id}`).about, `第 ${forDay.day.number} 天 · ${forDay.day.title}`, "a dated booking still names its day");
  assert.ok(checklistPart(library, make(""), {}).groups.flatMap((group) => group.items).every((item) => item.about === ""), "without dates the deadline already names the day");
  assert.match(checklistPart(library, make(""), {}).hint, /还没填出发日/);
});

test("an overdue item says so until it is ticked", () => {
  const plain = make();
  const late = ownTimeline(library, plain, "2030-06-18", "2030-06-01").find((item) => item.late);
  assert.ok(late, "something is overdue two weeks before leaving");
  const find = (checks) => checklistPart(library, plain, { checks, today: "2030-06-01" }).groups.flatMap((group) => group.items).find((item) => item.id === `plan:${late.id}`);
  assert.match(find({}).when, /已经过了/);
  assert.doesNotMatch(find({ [`plan:${late.id}`]: true }).when, /已经过了/);
});

test("the document and the text export list the same things to book and get ready", () => {
  const plain = make();
  const text = tripToMarkdown(plain, { library, checks: {}, prep: null, today: "2030-04-03" });
  const part = checklistPart(library, plain, { today: "2030-04-03" });
  for (const item of part.groups.filter((group) => ["when", "ready"].includes(group.id)).flatMap((group) => group.items)) {
    assert.ok(text.includes(item.title), item.title);
  }
});
