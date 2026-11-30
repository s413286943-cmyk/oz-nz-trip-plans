const BASE = "https://oznz-trips.coze.site";
const PAGES = ["", "/nz", "/nz/costs", "/nz/dining", "/nz/prep", "/nz/te-anau", "/au2026", "/au2026/guide", "/au2026/days", "/gor", "/gor/guide", "/gor/days", "/plan", "/method"];

export default function sitemap() {
  return PAGES.map((page) => ({ url: `${BASE}${page}` }));
}
