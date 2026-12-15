// The visitor's whole plan as one document (the page that is saved as a PDF): what the checklist and the
// budget pages show, gathered the same way, so the document never says something those pages do not.
import { estimateOwnBudget, ownTimeline } from "./compose.js";
import { dayNumber, money, monthDay, shortDate, shortTransport } from "./format.js";
import { piesByCurrency } from "./pie.js";

export const DOC_PARTS = [
  { id: "days", label: "每天行程" },
  { id: "budget", label: "预算" },
  { id: "prep", label: "要订、要办的事" },
  { id: "sos", label: "应急电话" },
];

const amountsText = (amounts) => Object.entries(amounts || {}).map(([currency, value]) => money(Math.round(value), currency)).join(" + ");

// One line per day for the table at the front.
export function dayRows(days) {
  return days.map((day) => ({
    id: day.id,
    number: dayNumber(day),
    date: day.date ? `${monthDay(day.date)} ${day.weekday || ""}`.trim() : "",
    title: day.title || "",
    base: day.lodgingStatus === "无需住宿" ? "" : day.base || "",
    way: shortTransport(day),
  }));
}

// The budget as the budget page works it out, amounts already written.
export function budgetPart(library, data) {
  const { plan } = data;
  const party = { adults: plan.adults, children: plan.children || 0, rooms: plan.rooms, cars: plan.cars };
  const budget = estimateOwnBudget(library, data, party, plan.budget || {});
  const currencies = Object.keys(budget.totals);
  return {
    intro: `按 ${budget.counts.days} 天、${budget.people} 个人、${budget.rooms} 间房${budget.counts.carDays ? `、${budget.cars} 辆车（开车 ${budget.counts.carDays} 天）` : ""}。${budget.note}`,
    lines: budget.lines.map((line) => ({ kind: line.kind, label: line.label, amount: amountsText(line.amounts) || "—", edited: line.edited, note: line.note })),
    totals: currencies.map((currency) => ({ currency, amount: money(Math.round(budget.totals[currency]), currency) })),
    pies: piesByCurrency(budget.lines.map((line) => ({ id: line.kind, label: line.label, amounts: line.amounts })), currencies),
  };
}

// The checklist as the checklist page lists it: the same items under the same ids, without the removed
// ones, each with whether it is ticked. `prep`: { added, hidden }; `checks`: { id: true }.
export function checklistPart(library, data, { prep = null, checks = {}, today = "" } = {}) {
  const hidden = new Set(prep?.hidden || []);
  const startDate = data.plan?.startDate || "";
  const timed = ownTimeline(library, data, startDate, today).map((item) => {
    const id = `plan:${item.id}`;
    const done = Boolean(checks[id]);
    const when = item.due ? `${shortDate(item.due)} 前${item.late && !done ? "（已经过了，尽快）" : ""}` : item.when;
    // With dates the deadline no longer says which day it is for, so the day is named beside it.
    const about = item.due && item.day ? `第 ${item.day.number} 天 · ${item.day.title}` : "";
    return { id, kind: item.kind, when, about, title: item.title, detail: item.detail || "", done };
  });
  const todos = (data.todos || []).map((todo) => ({ id: todo.id, kind: todo.kind === "book" ? "todo-book" : "todo-prep", when: todo.dueLabel || "", title: todo.title, detail: todo.detail || "", done: Boolean(checks[todo.id]), sortOrder: todo.sortOrder || 0 }));
  const added = (prep?.added || []).map((item) => ({ id: item.id, kind: "mine", when: "", title: item.title, detail: item.detail || "", done: Boolean(checks[item.id]) }));
  const groups = [
    { id: "when", title: "什么时候订什么", items: timed.filter((item) => item.kind === "book") },
    { id: "ready", title: "出发前要办的", items: timed.filter((item) => item.kind === "prep") },
    { id: "book", title: "要提前订的", items: todos.filter((item) => item.kind === "todo-book") },
    { id: "prep", title: "要准备的", items: todos.filter((item) => item.kind === "todo-prep").sort((a, b) => a.sortOrder - b.sortOrder) },
    { id: "mine", title: "新加的", items: added },
  ].map((group) => ({ ...group, items: group.items.filter((item) => !hidden.has(item.id)) })).filter((group) => group.items.length);
  const all = groups.flatMap((group) => group.items);
  return {
    hint: startDate ? `按第 1 天（${shortDate(startDate)}）往前推。` : "还没填出发日，先按提前多少天写。",
    groups,
    done: all.filter((item) => item.done).length,
    total: all.length,
  };
}
