import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { placeOf, presetStops } from "../src/lib/compose.js";
import { sameRoute } from "../src/lib/routeDraft.js";
import { isRouteHash, linkCarries, readRouteHash, routeHash, routeLink } from "../src/lib/routeLink.js";

const library = JSON.parse(readFileSync(new URL("../data/places.json", import.meta.url), "utf8"));
const EMPTY = { stops: [], startDate: "", adults: 2, children: 0, rooms: 1, cars: 1, pace: "ours" };
const known = (placeId) => placeOf(library, placeId);
const countryOf = (stop) => (stop.placeId ? placeOf(library, stop.placeId).country : stop.country);
const shape = (stops) => stops.map((stop) => [stop.placeId, stop.name || "", countryOf(stop), stop.nights, stop.tz || ""]);

test("a route comes back from its link as it went in", () => {
  const stops = [
    ...presetStops(library, "nz"),
    { key: "own", placeId: "", name: "瓦纳卡湖边的小镇", country: "nz", nights: 2 },
    { key: "west", placeId: "", name: "珀斯", country: "au", nights: 3, tz: "Australia/Perth" },
  ];
  const route = { ...EMPTY, stops, startDate: "2030-05-06", adults: 3, children: 1, rooms: 2, cars: 2, pace: "easy" };
  const link = routeLink("https://example.invalid", route);
  assert.match(link, /^https:\/\/example\.invalid\/plan#r=[\w-]+$/, "only letters, digits, - and _ follow the mark");
  const back = readRouteHash(link.slice(link.indexOf("#")), EMPTY, known);
  assert.deepEqual(shape(back.stops), shape(stops));
  assert.deepEqual(back.stops.map((stop) => stop.country), stops.map(countryOf), "a place of the site's brings its country");
  assert.deepEqual([back.startDate, back.adults, back.children, back.rooms, back.cars, back.pace], ["2030-05-06", 3, 1, 2, 2, "easy"]);
  assert.equal(new Set(back.stops.map((stop) => stop.key)).size, stops.length, "every stop has a key of its own");
});

test("the link carries the route and nothing else of a plan", () => {
  const plan = { ...EMPTY, stops: presetStops(library, "au2026"), budget: { food: { CNY: 9000 } }, basis: { stops: [] }, title: "一家人的方案" };
  const packed = JSON.parse(Buffer.from(routeHash(plan).slice(3), "base64url").toString("utf8"));
  assert.deepEqual(Object.keys(packed).sort(), ["p", "s", "v"]);
  assert.ok(packed.s.every(([place, nights]) => typeof place === "string" && Number.isInteger(nights)));
});

test("a link that is cut short, not from here or far too long is refused in words for the reader", () => {
  const good = routeHash({ ...EMPTY, stops: presetStops(library, "nz") });
  for (const hash of [good.slice(0, -9), "#r=", "#r=%%%", `#r=${Buffer.from("[1,2]").toString("base64url")}`, `#r=${Buffer.from('{"v":2,"s":[]}').toString("base64url")}`, `#r=${"A".repeat(7000)}`, "#day-d1"]) {
    assert.throws(() => readRouteHash(hash, EMPTY, known), /链接/, hash.slice(0, 20));
  }
  assert.equal(isRouteHash("#day-d1"), false);
  assert.equal(isRouteHash(good), true);
});

test("what a link claims is kept in range and unknown places are dropped", () => {
  const pack = (value) => `#r=${Buffer.from(JSON.stringify(value)).toString("base64url")}`;
  const first = presetStops(library, "nz")[0].placeId;
  const back = readRouteHash(pack({ v: 1, s: [[first, 99], ["r-nowhere", 2], [{ n: "x".repeat(90), c: "mars", z: "Not/AZone" }, -3], "junk", [{ n: 5 }, 1]], d: "someday", p: [0, -1, "2", 1.5] }), EMPTY, known);
  assert.deepEqual(shape(back.stops), [[first, "", library.places.find((place) => place.id === first).country, 30, ""], ["", "x".repeat(40), "", 1, ""]]);
  assert.deepEqual([back.startDate, back.adults, back.children, back.rooms, back.cars, back.pace], ["", 2, 0, 1, 1, "ours"]);
  assert.throws(() => readRouteHash(pack({ v: 1, s: [["r-nowhere", 2]] }), EMPTY, known), /链接里的地方/);
  const many = readRouteHash(pack({ v: 1, s: [[first, 2]], p: [1e308, 500, 99, 2 ** 40] }), EMPTY, known);
  assert.deepEqual([many.adults, many.children, many.rooms, many.cars], [9, 6, 6, 3], "no more people, rooms or cars than the page lets anyone pick");
});

test("no link is made for a route it could not bring back whole", () => {
  const first = presetStops(library, "nz")[0];
  const own = (name, nights = 2) => ({ key: name, placeId: "", name, country: "nz", nights });
  assert.equal(linkCarries({ ...EMPTY, stops: presetStops(library, "nz") }), true);
  assert.equal(linkCarries({ ...EMPTY, stops: Array.from({ length: 41 }, () => first) }), false, "41 stops");
  assert.equal(linkCarries({ ...EMPTY, stops: [{ ...first, nights: 31 }] }), false, "31 nights in one place");
  assert.equal(linkCarries({ ...EMPTY, stops: [own("湖".repeat(41))] }), false, "a name of 41 characters");
  assert.equal(linkCarries({ ...EMPTY, stops: Array.from({ length: 40 }, (_, index) => own(`${index}`.padEnd(40, "湖"))) }), false, "longer than a link may be");
  const most = { ...EMPTY, stops: Array.from({ length: 40 }, () => ({ ...first, nights: 30 })) };
  assert.equal(linkCarries(most), true);
  assert.equal(readRouteHash(routeHash(most), EMPTY, known).stops.length, 40);
});

test("two routes are the same when they say the same places, nights and party", () => {
  const preset = { ...EMPTY, stops: presetStops(library, "nz") };
  assert.equal(sameRoute(preset, readRouteHash(routeHash(preset), EMPTY, known)), true, "a reference route and its own link");
  const perth = (tz) => ({ ...EMPTY, stops: [{ key: "a", placeId: "", name: "西边的小城", country: "au", nights: 2, tz }] });
  assert.equal(sameRoute(perth("Australia/Perth"), perth("Australia/Sydney")), false, "a different time zone is a different route");
  assert.equal(sameRoute(preset, { ...preset, adults: 3 }), false);
  assert.equal(sameRoute(preset, { ...preset, stops: preset.stops.slice(1) }), false);
});
