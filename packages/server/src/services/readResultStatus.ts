import { type H3Event, HTTPResponse } from "h3";
import { responseErrorOf } from "../errors/responseErrorOf.ts";

/**
 * The status the response to a route's result will have; an error result
 * has the status the error handler answers with, an h3 `HTTPResponse`
 * without a status the one staged on the event.
 *
 * @param result - What the route returned: an operation result, an error result or an h3 response.
 * @param event - The event of the request, whose staged status is the fallback.
 * @returns The HTTP status code.
 */
export function readResultStatus(result: unknown, event: H3Event): number {
  if (result instanceof Response) return result.status;
  if (result instanceof HTTPResponse) return result.status ?? event.res.status ?? 200;
  if (result instanceof Error) return responseErrorOf(result, event).status;
  // h3 marks a handler that found nothing with this symbol.
  if (result === Symbol.for("h3.notFound")) return 404;
  return event.res.status ?? 200;
}
