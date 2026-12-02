import type { Consistency } from "@funduslabs/authz";

/** Prefix of a ZedToken in `Fundus-Consistency`. */
const AT_LEAST_AS_FRESH = "at-least-as-fresh=";

/**
 * The freshness a request asks for with `Fundus-Consistency` (ADR G-0012
 * §6.5): `full`, `at-least-as-fresh=<ZedToken>`, or by default minimize latency.
 */
export function parseConsistency(header: string | string[] | undefined): Consistency {
  const value = Array.isArray(header) ? header[0] : header;
  if (value === "full") return { kind: "full" };
  if (value?.startsWith(AT_LEAST_AS_FRESH) === true) {
    return { kind: "atLeastAsFresh", zedToken: value.slice(AT_LEAST_AS_FRESH.length) };
  }
  return { kind: "minimizeLatency" };
}
