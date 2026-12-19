import type { H3Event } from "nitro";
import type { IPlatformRequestState } from "../interfaces/IPlatformRequestState.ts";
import { platformRequestStateKey } from "../constants/platformRequestStateKey.ts";

/**
 * The platform's state of a request of a file route (tenant, principal),
 * created empty on first use. Route middleware write to it.
 */
export function readPlatformRequestState(event: H3Event): IPlatformRequestState {
  const state = event.context[platformRequestStateKey] as IPlatformRequestState | undefined;
  if (state !== undefined) return state;
  const created: IPlatformRequestState = {};
  event.context[platformRequestStateKey] = created;
  return created;
}
