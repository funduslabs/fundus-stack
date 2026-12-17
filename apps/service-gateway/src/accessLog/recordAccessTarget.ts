import type { H3Event } from "nitro/h3";
import { ACCESS_TARGET_KEY } from "./accessTargetKey.ts";
import type { AccessTarget } from "./interfaces/AccessTarget.ts";

/** Records what the forwarding learned about a request for its access log entry, replacing what it recorded before. */
export function recordAccessTarget(event: H3Event, target: AccessTarget): void {
  event.context[ACCESS_TARGET_KEY] = target;
}
