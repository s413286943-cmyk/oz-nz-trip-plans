// "应急电话": the numbers to have at hand, by country, from the place library (places.json → sos).
// Public numbers only; nothing of anyone's own bookings is here.

// `countries`: the countries a route passes through, in its order. Groups without a country (the
// consular line) are for every route and come last. Null when the route is in none of the countries
// the library has numbers for.
export function sosFor(library, countries = []) {
  const groups = library?.sos?.groups || [];
  const wanted = [...new Set(countries)];
  const local = wanted.map((country) => groups.find((group) => group.country === country)).filter(Boolean);
  if (!local.length) return null;
  return { note: library.sos.note || "", groups: [...local, ...groups.filter((group) => !group.country)] };
}

// The countries of a plan's days, first seen first.
export const countriesOf = (days = []) => [...new Set(days.map((day) => day.country).filter(Boolean))];

// "0800 611 116" → "tel:0800611116"; "+86 10 12308" → "tel:+861012308".
export const telHref = (number) => `tel:${String(number).replace(/[^\d+*#]/g, "")}`;
