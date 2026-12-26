import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isInAudience } from "./isInAudience.ts";

/**
 * Whether an event reaches the stream's principal: some entry of its
 * `audience` matches (`isInAudience`). Events without an audience reach
 * no stream.
 *
 * @param context - The context of the stream's request, which names its principal.
 * @param event - The event published to the realtime channel.
 * @returns Whether the stream gets the event.
 */
export async function reachesStream(context: IRequestContext, event: IEventEnvelope): Promise<boolean> {
  for (const entry of event.audience ?? []) {
    if (await isInAudience(context, entry)) return true;
  }
  return false;
}
