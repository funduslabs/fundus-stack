import type { H3Event } from "h3";
import { toFundusError } from "./toFundusError.ts";

/** What h3 returns when no route matched. */
const NOT_FOUND = Symbol.for("h3.notFound");

/**
 * The status the response to a route's result will have; an error result
 * has the status the error handler answers with.
 */
export function readResultStatus(result: unknown, event: H3Event): number {
  if (result instanceof Response) return result.status;
  if (result instanceof Error) return toFundusError(result, event).status;
  if (result === NOT_FOUND) return 404;
  return event.res.status ?? 200;
}
