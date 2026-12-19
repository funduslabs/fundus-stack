import type { H3Event } from "nitro";
import type { H3EventContext } from "nitro/h3";
import type { IPlatformRequestState } from "../interfaces/IPlatformRequestState.ts";
import { PLATFORM_REQUEST_STATE_KEY } from "../constants/PLATFORM_REQUEST_STATE_KEY.ts";

/**
 * The platform's state of a request of a file route (tenant, principal),
 * created empty on first use. Route middleware replace it (`writePlatformRequestState`).
 *
 * @param event - The request event whose context holds the state.
 * @returns The state of the request.
 */
export function readPlatformRequestState(event: H3Event): IPlatformRequestState {
  const state = event.context[PLATFORM_REQUEST_STATE_KEY];
  if (state !== undefined) return state;
  const created: IPlatformRequestState = {};
  Object.assign(event.context, { [PLATFORM_REQUEST_STATE_KEY]: created } satisfies H3EventContext);
  return created;
}
