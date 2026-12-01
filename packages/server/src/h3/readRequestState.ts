import type { H3Event } from "h3";
import { findRequestState } from "./findRequestState.ts";
import type { RequestState } from "./interfaces/RequestState.ts";

/**
 * The request state of an event; throws when the request fields middleware
 * did not run before, which is a mistake in the middleware setup.
 */
export function readRequestState(event: H3Event): RequestState {
  const state = findRequestState(event);
  if (state === undefined) throw new Error("The request fields middleware did not run for this request.");
  return state;
}
