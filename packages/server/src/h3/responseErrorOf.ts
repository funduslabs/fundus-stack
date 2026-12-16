import { type H3Event, HTTPError } from "h3";
import { fromThrownError } from "../jsonApi/fromThrownError.ts";
import type { ResponseError } from "../jsonApi/interfaces/ResponseError.ts";
import { internalError } from "../jsonApi/internalError.ts";
import { isRequestError } from "../jsonApi/isRequestError.ts";
import { toResponseError } from "../jsonApi/toResponseError.ts";

/**
 * Turns what a route, a middleware or h3 itself threw or returned as an
 * error into the error the response is written from: the `RequestError` of
 * `toHttpError`, an `Error` with a code of the registry (also when h3
 * wrapped it in an `HTTPError`), an `HTTPError` of h3 (no route `404`,
 * `405`, a malformed request) with its status, anything else as `500`
 * `internal`.
 *
 * @param thrown - What was thrown or returned.
 * @param event - The event of the request.
 * @returns The error of the response.
 */
export function responseErrorOf(thrown: unknown, event: H3Event): ResponseError {
  const coded = fromThrownError(thrown);
  if (coded !== undefined) return coded;
  if (!HTTPError.isError(thrown)) return internalError(thrown);
  if (isRequestError(thrown.data)) return toResponseError(thrown.data);
  const cause = wrappedErrorOf(thrown);
  const wrapped = fromThrownError(cause);
  if (wrapped !== undefined) return wrapped;
  if (thrown.unhandled === true) return internalError(cause ?? thrown);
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

/** The error of an `HTTPError` that h3 raised on purpose. */
function fromHttpError(error: HTTPError, event: H3Event): ResponseError {
  if (error.status === 404) {
    return { code: "not_found", status: 404, detail: `No operation has the path ${event.url.pathname}.` };
  }
  if (error.status === 405) {
    const allow = error.headers?.get("allow") ?? "";
    return {
      code: "method_not_allowed",
      status: 405,
      detail: `${event.req.method} is not allowed here; use ${allow}.`,
      headers: { allow },
    };
  }
  return {
    code: error.status < 500 ? "invalid_request" : "internal",
    status: error.status,
    detail: error.message,
    headers: error.headers === undefined ? undefined : Object.fromEntries(error.headers),
  };
}
