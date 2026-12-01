import { FundusError, isFundusError } from "@fundusstack/core";
import { type H3Event, HTTPError } from "h3";
import { toInternalError } from "../jsonApi/toInternalError.ts";

/**
 * Turns what a route, a middleware or h3 itself threw or returned as an
 * error into the `FundusError` the response is written from: a
 * `FundusError` as it is (also when h3 or `handOverErrors` wrapped it in an
 * `HTTPError`), an `HTTPError` of h3 (no route `404`, `405`, a malformed
 * request) with its status, anything else as `500` `internal`.
 */
export function toFundusError(thrown: unknown, event: H3Event): FundusError {
  if (isFundusError(thrown)) return thrown;
  if (!HTTPError.isError(thrown)) return toInternalError(thrown);
  const cause = wrappedErrorOf(thrown);
  if (isFundusError(cause)) return cause;
  if (thrown.unhandled === true) return toInternalError(cause ?? thrown);
  return fromHttpError(thrown, event);
}

/**
 * The error an `HTTPError` wraps: h3 keeps a thrown error as `cause`, and
 * `new HTTPError({ cause })` keeps its details object, with the error in
 * its own `cause`.
 */
function wrappedErrorOf(error: HTTPError): Error | undefined {
  const cause: unknown = error.cause;
  if (cause instanceof Error) return cause;
  if (typeof cause === "object" && cause !== null && "cause" in cause && cause.cause instanceof Error) {
    return cause.cause;
  }
  return undefined;
}

/** A `FundusError` for an `HTTPError` that h3 raised on purpose. */
function fromHttpError(error: HTTPError, event: H3Event): FundusError {
  if (error.status === 404) {
    return new FundusError("not_found", `No operation has the path ${event.url.pathname}.`, { status: 404 });
  }
  if (error.status === 405) {
    const allow = error.headers?.get("allow") ?? "";
    return new FundusError("method_not_allowed", `${event.req.method} is not allowed here; use ${allow}.`, {
      status: 405,
      details: { headers: { allow } },
    });
  }
  return new FundusError(error.status < 500 ? "invalid_request" : "internal", error.message, {
    status: error.status,
    ...(error.headers === undefined ? {} : { details: { headers: Object.fromEntries(error.headers) } }),
  });
}
