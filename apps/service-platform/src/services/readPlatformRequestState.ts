import type { H3Event } from "nitro";
import type { IPlatformRequestState } from "../interfaces/IPlatformRequestState.ts";
import { PLATFORM_REQUEST_STATE_KEY } from "../constants/PLATFORM_REQUEST_STATE_KEY.ts";

/**
 * The platform's state of a request of a file route (tenant, principal),
 * created empty on first use. Route middleware replace it (`writePlatformRequestState`).
 */
export function readPlatformRequestState(event: H3Event): IPlatformRequestState {
  const state = event.context[PLATFORM_REQUEST_STATE_KEY] as IPlatformRequestState | undefined;
  if (state !== undefined) return state;
  const created: IPlatformRequestState = {};
  event.context[PLATFORM_REQUEST_STATE_KEY] = created;
  return created;
}
