import type { H3Event, H3EventContext } from "nitro/h3";
import { ACCESS_TARGET_KEY } from "./accessTargetKey.ts";
import type { IAccessTarget } from "./interfaces/IAccessTarget.ts";

/** Records what the forwarding learned about a request for its access log entry, replacing what it recorded before. */
export function recordAccessTarget(event: H3Event, target: IAccessTarget): void {
  Object.assign(event.context, { [ACCESS_TARGET_KEY]: target } satisfies H3EventContext);
}
