import type { IConsistency } from "../interfaces/IConsistency.ts";

/**
 * Turns a consistency into the `consistency` member of SpiceDB's HTTP API.
 *
 * @param consistency - How fresh the read must be; absent means minimal latency.
 * @returns The `consistency` member: `minimizeLatency`, `fullyConsistent` or `atLeastAsFresh` with the token.
 */
export function toApiConsistency(consistency: IConsistency | undefined): Record<string, unknown> {
  if (consistency === undefined || consistency.kind === "minimizeLatency") return { minimizeLatency: true };
  if (consistency.kind === "full") return { fullyConsistent: true };
  return { atLeastAsFresh: { token: consistency.zedToken } };
}
