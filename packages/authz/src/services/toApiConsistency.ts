import type { Consistency } from "../interfaces/Consistency.ts";

/**
 * Turns a consistency into the `consistency` member of SpiceDB's HTTP API.
 */
export function toApiConsistency(consistency: Consistency | undefined): Record<string, unknown> {
  if (consistency === undefined || consistency.kind === "minimizeLatency") return { minimizeLatency: true };
  if (consistency.kind === "full") return { fullyConsistent: true };
  return { atLeastAsFresh: { token: consistency.zedToken } };
}
