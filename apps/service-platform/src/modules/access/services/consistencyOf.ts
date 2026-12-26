import type { IConsistency } from "@fundusstack/server-sdk/spicedb";

/**
 * The freshness a request of the authorisation API asks for with
 * `Fundus-Consistency`: `full`, `at-least-as-fresh=<ZedToken>`, or by
 * default minimize latency.
 *
 * @param header - The value of `Fundus-Consistency`, `undefined` when the request has none.
 * @returns The consistency to read SpiceDB with.
 */
export function consistencyOf(header: string | undefined): IConsistency {
  if (header === undefined) return { kind: "minimizeLatency" };
  if (header === "full") return { kind: "full" };
  return { kind: "atLeastAsFresh", zedToken: header.slice("at-least-as-fresh=".length) };
}
