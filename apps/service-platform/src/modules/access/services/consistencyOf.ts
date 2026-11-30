import type { Consistency } from "../../../shared/clients/spicedb/index.ts";

/**
 * The freshness a request of the authorisation API asks for with
 * `Fundus-Consistency`: `full`, `at-least-as-fresh=<ZedToken>`, or by
 * default minimize latency.
 */
export function consistencyOf(header: string | undefined): Consistency {
  if (header === undefined) return { kind: "minimizeLatency" };
  if (header === "full") return { kind: "full" };
  return { kind: "atLeastAsFresh", zedToken: header.slice("at-least-as-fresh=".length) };
}
