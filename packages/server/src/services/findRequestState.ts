import type { H3Event } from "h3";
import type { RequestState } from "../interfaces/RequestState.ts";
import { requestStateKey } from "../constants/requestStateKey.ts";

/**
 * The request state of an event, or `undefined` when the request fields
 * middleware has not run for it (an error before any middleware).
 */
export function findRequestState(event: H3Event): RequestState | undefined {
  return event.context[requestStateKey] as RequestState | undefined;
}
