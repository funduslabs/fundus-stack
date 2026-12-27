import type { H3Event } from "h3";
import type { IRequestState } from "../interfaces/IRequestState.ts";
import { REQUEST_STATE_KEY } from "../constants/REQUEST_STATE_KEY.ts";

/**
 * The request state of an event, or `undefined` when the request fields
 * middleware has not run for it (an error before any middleware).
 *
 * @param event - The event of the request.
 * @returns The state, or `undefined` when none was stored.
 */
export function findRequestState(event: H3Event): IRequestState | undefined {
  return event.context[REQUEST_STATE_KEY];
}
