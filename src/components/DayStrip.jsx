import { dayNumber } from "@/lib/format";

// "跳到某一天": one small link per day, in a row that scrolls sideways. `prefix` is the start of the
// ids the page gives its days (day-<id> on the itinerary, dining-<id> on the meals page).
export default function DayStrip({ days, prefix }) {
  if (days.length < 4) return null;
  return (
    <nav className="share-daystrip" aria-label="跳到某一天">
      <ol>
        {days.map((day) => (
          <li key={day.id}>
            <a href={`#${prefix}-${day.id}`} aria-label={`第 ${dayNumber(day)} 天${day.base || day.city ? `，${day.base || day.city}` : ""}`}>
              <b>{dayNumber(day)}</b>
              <small>{day.base || day.city || ""}</small>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
