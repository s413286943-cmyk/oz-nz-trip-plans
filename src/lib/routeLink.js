// A route as a link to send to the people coming along: /plan#r=<the route>. Only what /plan asks for is
// in it (the stops in order with their nights, the first day, the party, the pace); the days of a plan,
// its checklist and its budget are not. It sits after the #, which browsers keep to themselves: opening
// the link does not send the route anywhere.
import { ImportError } from "./edits.js";
import { readDraftFile } from "./routeDraft.js";

export const LINK_MARK = "#r=";
// Longer than any route /plan can lay out: a link past this was not made here.
const LONGEST = 6000;
const MOST_STOPS = 40;
const LONGEST_NAME = 40;
// The most nights one stop keeps when a route is read back (routeDraft.js).
const MOST_NIGHTS = 30;

const toBase64Url = (text) => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (text) => {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

// What goes after the page's address. `route` is the form on /plan, or a plan's own record of it.
export function routeHash(route) {
  const stops = (route.stops || []).slice(0, MOST_STOPS).map((stop) => [
    stop.placeId || { n: String(stop.name || "").slice(0, LONGEST_NAME), c: stop.country || "", ...(stop.tz ? { z: stop.tz } : {}) },
    stop.nights,
  ]);
  const packed = {
    v: 1,
    s: stops,
    ...(route.startDate ? { d: route.startDate } : {}),
    p: [route.adults, route.children, route.rooms, route.cars],
    ...(route.pace === "easy" ? { e: 1 } : {}),
  };
  return `${LINK_MARK}${toBase64Url(JSON.stringify(packed))}`;
}

export const routeLink = (origin, route) => `${origin}/plan${routeHash(route)}`;

// Whether the link brings the whole route back: every stop, with its nights and its name. A route past
// these limits would arrive shortened, so no link is made for it.
export function linkCarries(route) {
  const stops = route.stops || [];
  if (stops.length > MOST_STOPS) return false;
  if (stops.some((stop) => stop.nights > MOST_NIGHTS || (!stop.placeId && String(stop.name || "").length > LONGEST_NAME))) return false;
  return routeHash(route).length <= LONGEST;
}

export const isRouteHash = (hash) => typeof hash === "string" && hash.startsWith(LINK_MARK);

// The route a link carries, checked the way a draft file is: places the site does not have are left out,
// numbers are kept in range. `placeFor(placeId)` gives the site's place, or nothing. Throws a message
// meant for the visitor.
export function readRouteHash(hash, empty, placeFor = () => null) {
  const broken = () => new ImportError("这个链接里的路线读不出来，可能没有复制完整。");
  if (!isRouteHash(hash) || hash.length > LONGEST) throw broken();
  let packed;
  try {
    packed = JSON.parse(fromBase64Url(hash.slice(LINK_MARK.length)));
  } catch {
    throw broken();
  }
  if (!packed || typeof packed !== "object" || packed.v !== 1 || !Array.isArray(packed.s)) throw broken();
  const [adults, children, rooms, cars] = Array.isArray(packed.p) ? packed.p : [];
  const stops = packed.s.slice(0, MOST_STOPS).filter(Array.isArray).map(([place, nights], index) => {
    const own = place && typeof place === "object" ? place : null;
    return {
      key: `s-link-${index}`,
      placeId: typeof place === "string" ? place : "",
      name: own && typeof own.n === "string" ? own.n.slice(0, LONGEST_NAME) : "",
      country: own ? (typeof own.c === "string" ? own.c : "") : placeFor(place)?.country || "",
      nights,
      ...(own && typeof own.z === "string" ? { tz: own.z } : {}),
    };
  });
  try {
    return readDraftFile(JSON.stringify({ stops, startDate: packed.d, adults, children, rooms, cars, pace: packed.e ? "easy" : "ours" }), empty, (placeId) => Boolean(placeFor(placeId)));
  } catch {
    throw new ImportError("链接里的地方这里都没有，路线排不出来。");
  }
}
