import { attemptSync, eventEnvelopeSchema, type IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IRealtimeHubContext } from "../interfaces/IRealtimeHubContext.ts";
import { REALTIME_CHANNEL_PREFIX } from "../constants/REALTIME_CHANNEL_PREFIX.ts";

/**
 * Hands an event that arrived on `fundus:events:<tenantId>` to this
 * replica's listeners of the tenant. A message that is no event envelope is
 * dropped; members the envelope does not know are kept.
 *
 * @param context - The hub's state, with the listeners per tenant.
 * @param channel - The Valkey channel the message arrived on, which names the tenant.
 * @param message - The message as received, JSON of an event envelope.
 */
export function deliverRealtimeMessage(context: IRealtimeHubContext, channel: string, message: string): void {
  const tenantListeners = context.listeners.get(channel.slice(REALTIME_CHANNEL_PREFIX.length));
  if (tenantListeners === undefined) return;
  const json = attemptSync<unknown>(() => JSON.parse(message));
  const parsed = eventEnvelopeSchema.loose().safeParse(json.isOk ? json.value : undefined);
  if (!parsed.success) return;
  const { audience, ...envelope } = parsed.data;
  const event: IEventEnvelope = { ...envelope, ...(audience === undefined ? {} : { audience }) };
  for (const listener of tenantListeners) listener(event);
}
