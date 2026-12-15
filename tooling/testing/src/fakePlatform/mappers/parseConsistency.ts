import type { Consistency } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";

/** Prefix of a ZedToken in `Fundus-Consistency`. */
const AT_LEAST_AS_FRESH = "at-least-as-fresh=";

/**
 * The freshness a request asks for with `Fundus-Consistency` (ADR G-0012
 * §6.5): `full` or `at-least-as-fresh=<ZedToken>`; any other value is
 * `400`. Without the header the fake platform reads `full` instead of the
 * platform's minimize latency, so a scenario sees what it just wrote
 * without passing ZedTokens around.
 */
export function parseConsistency(header: string | string[] | undefined): Consistency {
  const value = Array.isArray(header) ? header[0] : header;
  if (value === undefined || value === "full") return { kind: "full" };
  if (value.startsWith(AT_LEAST_AS_FRESH) && value.length > AT_LEAST_AS_FRESH.length) {
    return { kind: "atLeastAsFresh", zedToken: value.slice(AT_LEAST_AS_FRESH.length) };
  }
  throw new FundusError(
    "invalid_request",
    "Fundus-Consistency must be full or at-least-as-fresh=<ZedToken>.",
    {
      status: 400,
      details: { source: { header: "Fundus-Consistency" } },
    },
  );
}
