"use client";

import { FactsContext } from "@/components/StopFacts";
import { factsFor } from "@/lib/stopFacts";

export default function WithFacts({ children }) {
  return <FactsContext.Provider value={factsFor}>{children}</FactsContext.Provider>;
}
