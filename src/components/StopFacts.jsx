"use client";

import { createContext, useContext } from "react";

// Only the New Zealand route and a reader's own plan carry facts; those pages put them here (WithFacts), so
// the other routes, which share the day cards, neither show them nor download them.
export const FactsContext = createContext(null);

// One line under a step; the facts open below it.
export default function StopFacts({ block }) {
  const factsFor = useContext(FactsContext);
  const facts = factsFor ? factsFor(block) : [];
  if (!facts.length) return null;
  return (
    <details className="share-facts">
      <summary><b>关于这里</b> {facts.length} 条<span className="share-sr">，{block.place}</span></summary>
      <ul>
        {facts.map((fact) => (
          <li key={fact.title}>
            <b><em>{fact.kind}</em>{fact.title}</b>
            <p>{fact.text}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
