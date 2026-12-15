// The picture a meal shows on the meals page. Pictures are the site's own files, one per booked meal of
// the reference route. A copy kept on the device, or a file opened from elsewhere, can say anything in
// this field, so only the site's own picture paths are shown.
const OWN_PICTURE = /^\/(?:nz|au2026|gor)\/dining-[a-z0-9-]+\.jpg$/;

export const ownPicture = (url) => (typeof url === "string" && OWN_PICTURE.test(url) ? url : "");

// `row`: the meal as the visitor has it now. `originals`: the reference route's meals. A copy made before
// meals had pictures gets the reference route's picture of the same place (that day's meal first, days may
// have moved since).
export function mealPicture(row, originals = []) {
  const own = ownPicture(row.imageUrl);
  if (own) return own;
  const place = String(row.place || "").trim();
  const same = originals.filter((item) => ownPicture(item.imageUrl) && String(item.place || "").trim() === place);
  return (same.find((item) => item.dayId === row.dayId && item.meal === row.meal) || same[0])?.imageUrl || "";
}
