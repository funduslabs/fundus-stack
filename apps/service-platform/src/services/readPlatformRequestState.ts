import type { H3Event } from "nitro";
import type { PlatformRequestState } from "../interfaces/PlatformRequestState.ts";
import { platformRequestStateKey } from "../constants/platformRequestStateKey.ts";

/**
 * The platform's state of a request of a file route (tenant, principal),
 * created empty on first use. Route middleware write to it.
 */
export function readPlatformRequestState(event: H3Event): PlatformRequestState {
  const state = event.context[platformRequestStateKey] as PlatformRequestState | undefined;
  if (state !== undefined) return state;
  const created: PlatformRequestState = {};
  event.context[platformRequestStateKey] = created;
  return created;
}
