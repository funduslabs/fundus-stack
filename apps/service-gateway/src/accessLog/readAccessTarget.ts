import type { H3Event } from "nitro/h3";
import { ACCESS_TARGET_KEY } from "./accessTargetKey.ts";
import type { IAccessTarget } from "./interfaces/IAccessTarget.ts";

/** What the forwarding recorded about a request for its access log entry; nothing when it recorded nothing. */
export function readAccessTarget(event: H3Event): IAccessTarget {
  return (event.context[ACCESS_TARGET_KEY] as IAccessTarget | undefined) ?? {};
}
