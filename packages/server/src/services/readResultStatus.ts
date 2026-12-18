import { type H3Event, HTTPResponse } from "h3";
import { responseErrorOf } from "../errors/responseErrorOf.ts";

/** What h3 returns when no route matched. */
const NOT_FOUND = Symbol.for("h3.notFound");

/**
 * The status the response to a route's result will have; an error result
 * has the status the error handler answers with, an h3 `HTTPResponse`
 * without a status the one staged on the event.
 */
export function readResultStatus(result: unknown, event: H3Event): number {
  if (result instanceof Response) return result.status;
  if (result instanceof HTTPResponse) return result.status ?? event.res.status ?? 200;
  if (result instanceof Error) return responseErrorOf(result, event).status;
  if (result === NOT_FOUND) return 404;
  return event.res.status ?? 200;
}
