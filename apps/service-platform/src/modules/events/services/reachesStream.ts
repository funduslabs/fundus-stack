import type { IEventEnvelope } from "@fundusstack/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isInAudience } from "./isInAudience.ts";

/**
 * Whether an event reaches the stream's principal: some entry of its
 * `audience` matches (`isInAudience`). Events without an audience reach
 * no stream.
 */
export async function reachesStream(context: IRequestContext, event: IEventEnvelope): Promise<boolean> {
  for (const entry of event.audience ?? []) {
    if (await isInAudience(context, entry)) return true;
  }
  return false;
}
