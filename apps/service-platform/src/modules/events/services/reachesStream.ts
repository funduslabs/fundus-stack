import type { EventEnvelope } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { isInAudience } from "./isInAudience.ts";

/**
 * Whether an event reaches the stream's principal: some entry of its
 * `audience` matches (`isInAudience`). Events without an audience reach
 * no stream.
 */
export async function reachesStream(context: RequestContext, event: EventEnvelope): Promise<boolean> {
  for (const entry of event.audience ?? []) {
    if (await isInAudience(context, entry)) return true;
  }
  return false;
}
