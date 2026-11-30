// What is worth knowing at a step of the New Zealand route: history, names, nature, one or two lines each.
// The facts come from the export next to the route (data/stop-facts.json) and go by the step's place, so a
// reader's own copy and a plan laid out from the route show them wherever the place is still the same.
// Places the route names twice are told apart by what is done there.
import library from "../../data/stop-facts.json" with { type: "json" };

const byPlace = new Map();
for (const step of library.steps) byPlace.set(step.place, [...(byPlace.get(step.place) || []), step]);

export function factsFor(block) {
  const steps = byPlace.get(String(block?.place || "").trim()) || [];
  const activity = String(block?.activity || "").trim();
  const step = steps.find((item) => item.activity === undefined || item.activity.trim() === activity);
  return step ? step.facts : [];
}
