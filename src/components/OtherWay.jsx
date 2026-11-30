"use client";

import Link from "next/link";

import { DayCard } from "./TripPlan";

// Another way to spend a few days of a reference route: read here, then loaded into 排路线 to change it.
export default function OtherWay({ way, preset }) {
  return (
    <>
      <section className="nz-section share-otherway">
        <h1>{way.title}</h1>
        <p className="share-lede">{way.intro}</p>
        <ul className="nz-notes" aria-label="怎么选">
          {way.compare.map((item) => <li key={item.label}><b>{item.label}</b>{item.text}</li>)}
        </ul>
        <p><Link className="share-link" href={`/plan?from=${preset}`}>按这个走法排路线</Link></p>
      </section>
      <section className="nz-stage" aria-label={way.title}>
        <header className="nz-stage-head">
          <h2>这三天怎么走</h2>
        </header>
        <ol className="nz-days">
          {way.days.map((day) => <DayCard key={day.id} day={day} />)}
        </ol>
      </section>
    </>
  );
}
