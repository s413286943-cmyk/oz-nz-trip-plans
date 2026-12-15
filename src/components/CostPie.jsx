"use client";

import { useState } from "react";

import { shareText } from "@/lib/pie";

const SIZE = 120;
const CENTER = SIZE / 2;
const OUTER = 56;
const INNER = 40;
// A thin gap of the card's own colour between slices, in radians at the outer edge.
const GAP = 2 / OUTER;

const point = (radius, angle) => [CENTER + radius * Math.sin(angle), CENTER - radius * Math.cos(angle)];

// A ring slice from one angle to another, clockwise from the top.
function slicePath(start, end) {
  // A very thin slice keeps some width rather than vanishing into the gaps.
  const gap = Math.min(GAP, (end - start) / 2);
  const from = start + gap / 2;
  const to = end - gap / 2;
  const large = to - from > Math.PI ? 1 : 0;
  const [ox1, oy1] = point(OUTER, from);
  const [ox2, oy2] = point(OUTER, to);
  const [ix2, iy2] = point(INNER, to);
  const [ix1, iy1] = point(INNER, from);
  return `M${ox1} ${oy1}A${OUTER} ${OUTER} 0 ${large} 1 ${ox2} ${oy2}L${ix2} ${iy2}A${INNER} ${INNER} 0 ${large} 0 ${ix1} ${iy1}Z`;
}

const colour = (kind) => `var(--pie-${kind})`;

// `slices` come from lib/pie.js, each with `text`: its amount as the page writes money (withText). `plain`
// leaves the amounts to a table next to the chart and keeps only names and shares in the list.
// The total is not written in the ring: the pages give it right above, and a long amount does not fit.
export default function CostPie({ name, slices, plain = false }) {
  const [focus, setFocus] = useState("");
  if (!slices.length) return null;
  const single = slices.length === 1;
  const words = slices.map((slice) => `${slice.label} ${shareText(slice.share)}`).join("，");
  return (
    <figure className={`share-pie${plain ? " is-plain" : ""}`}>
      <div className="share-pie-chart">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${name}各类占比：${words}`}>
          {single ? (
            <circle cx={CENTER} cy={CENTER} r={(OUTER + INNER) / 2} fill="none" style={{ stroke: colour(slices[0].kind) }} strokeWidth={OUTER - INNER} />
          ) : (
            slices.map((slice) => (
              <path
                key={slice.kind}
                d={slicePath(slice.start, slice.end)}
                style={{ fill: colour(slice.kind) }}
                className={focus && focus !== slice.kind ? "is-dim" : undefined}
                onPointerEnter={() => setFocus(slice.kind)}
                onPointerLeave={() => setFocus("")}
                onClick={() => setFocus((current) => (current === slice.kind ? "" : slice.kind))}
              >
                <title>{[slice.label, slice.text, shareText(slice.share)].filter(Boolean).join(" · ")}</title>
              </path>
            ))
          )}
        </svg>
        <div className="share-pie-center" aria-hidden="true">
          <span>{name}</span>
        </div>
      </div>
      <figcaption>
        <ul className="share-pie-legend">
          {slices.map((slice) => (
            <li
              key={slice.kind}
              className={focus && focus !== slice.kind ? "is-dim" : undefined}
              onPointerEnter={() => setFocus(slice.kind)}
              onPointerLeave={() => setFocus("")}
            >
              <i style={{ background: colour(slice.kind) }} aria-hidden="true" />
              <b>{slice.label}</b>
              <span className="share-pie-amount">
                {!plain && slice.text}
                <small>{shareText(slice.share)}</small>
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
