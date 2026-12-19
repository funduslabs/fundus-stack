import type { H3Event } from "nitro";
import type { H3EventContext } from "nitro/h3";
import type { IPlatformRequestState } from "../interfaces/IPlatformRequestState.ts";
import { PLATFORM_REQUEST_STATE_KEY } from "../constants/PLATFORM_REQUEST_STATE_KEY.ts";
import { readPlatformRequestState } from "./readPlatformRequestState.ts";

/**
 * Puts a new state of the request on the event: the current one with the
 * given members replaced.
 *
 * @param event - The request.
 * @param changes - The members to set.
 */
export function writePlatformRequestState(event: H3Event, changes: IPlatformRequestState): void {
  const state: IPlatformRequestState = { ...readPlatformRequestState(event), ...changes };
  Object.assign(event.context, { [PLATFORM_REQUEST_STATE_KEY]: state } satisfies H3EventContext);
}
