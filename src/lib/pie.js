// A ring chart of what the money went on: one slice per kind of spending, one chart per currency.

// The kinds the chart has a colour for (share.css, --pie-<kind>), in the order the slices are drawn.
export const PIE_KINDS = ["flight", "lodging", "car", "transport", "activity", "dining", "groceries", "shopping", "other"];

// Budget lines that share a slice: the full cover belongs with the car, food is what was eaten.
const SAME_SLICE = { insurance: "car", food: "dining" };

// Rows that only have a name (the 2026 tables) get their kind from it.
const BY_NAME = [
  [/机票/, "flight"],
  [/酒店|住宿|住处/, "lodging"],
  [/超市/, "groceries"],
  [/餐饮|吃喝/, "dining"],
  [/租车/, "car"],
  [/活动|门票/, "activity"],
  [/交通|油费/, "transport"],
  [/购物/, "shopping"],
];

export function kindOf(id, label = "") {
  const known = SAME_SLICE[id] || id;
  if (PIE_KINDS.includes(known)) return known;
  return BY_NAME.find(([words]) => words.test(label))?.[1] || "other";
}

// "≈ ¥26,941" → 26941; a text with no amount in it is 0.
export function amountIn(text) {
  const found = String(text ?? "").replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return found ? Number(found[0]) : 0;
}

// "34%"; a sliver still says it is there, and nearly everything is not rounded up to all of it.
export function shareText(share) {
  const value = share * 100;
  if (value > 0 && value < 1) return "<1%";
  if (value > 99 && share < 1) return ">99%";
  return `${Math.round(value)}%`;
}

// `rows`: [{ id, label, amount }]. Rows of one kind become one slice (its names joined), amounts of zero
// or less are left out, and each slice gets its share and where it starts and ends on the ring (radians,
// clockwise from the top).
export function pieSlices(rows) {
  const merged = [];
  for (const row of rows || []) {
    const amount = Number(row.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const kind = kindOf(row.id, row.label);
    const same = merged.find((slice) => slice.kind === kind);
    if (same) {
      same.amount += amount;
      same.label = `${same.label}、${row.label}`;
    } else {
      merged.push({ kind, label: row.label, amount });
    }
  }
  const total = merged.reduce((sum, slice) => sum + slice.amount, 0);
  let turned = 0;
  return merged.map((slice) => {
    const share = slice.amount / total;
    const start = turned;
    turned += share * Math.PI * 2;
    return { ...slice, share, start, end: turned };
  });
}

// Slices with their amounts written out (`write(amount)`), ready for the chart.
export const withText = (slices, write) => slices.map((slice) => ({ ...slice, text: write(slice.amount) }));

// One chart per currency from rows that carry { amounts: { CNY, NZD } }: [{ currency, total, slices }].
export function piesByCurrency(rows, currencies) {
  return currencies
    .map((currency) => {
      const slices = pieSlices(rows.map((row) => ({ id: row.id, label: row.label, amount: row.amounts?.[currency] || 0 })));
      return { currency, total: slices.reduce((sum, slice) => sum + slice.amount, 0), slices };
    })
    .filter((pie) => pie.slices.length > 0);
}
