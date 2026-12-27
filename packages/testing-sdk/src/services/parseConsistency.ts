import type { IConsistency } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/** Prefix of a ZedToken in `Fundus-Consistency`. */
const AT_LEAST_AS_FRESH = "at-least-as-fresh=";

/**
 * The freshness a request asks for with `Fundus-Consistency`:
 * `full` or `at-least-as-fresh=<ZedToken>`; any other value is
 * `400`. Without the header the fake platform reads `full` instead of the
 * platform's minimize latency, so a scenario sees what it just wrote
 * without passing ZedTokens around.
 *
 * @param header - The value of the `Fundus-Consistency` header, as Node parsed it; the first of several counts.
 * @returns The consistency to read with, or `invalid_request` for any other value.
 */
export function parseConsistency(
  header: string | readonly string[] | undefined,
): IResult<IConsistency, IFakeError> {
  const value = Array.isArray(header) ? header[0] : header;
  if (value === undefined || value === "full") return ok({ kind: "full" });
  if (value.startsWith(AT_LEAST_AS_FRESH) && value.length > AT_LEAST_AS_FRESH.length) {
    return ok({ kind: "atLeastAsFresh", zedToken: value.slice(AT_LEAST_AS_FRESH.length) });
  }
  return err({
    code: "invalid_request",
    detail: "Fundus-Consistency must be full or at-least-as-fresh=<ZedToken>.",
    source: { header: "Fundus-Consistency" },
  });
}
