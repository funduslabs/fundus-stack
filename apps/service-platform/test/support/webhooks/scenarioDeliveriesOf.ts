import type { WebhookDelivery } from "../../stubs/interfaces/WebhookDelivery.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { webhookReceiverPathOf } from "./webhookReceiverPathOf.ts";

/**
 * The deliveries of an event type the webhook receiver got at the
 * scenario's URL, oldest first.
 */
export function scenarioDeliveriesOf(world: PlatformWorld, eventType: string): WebhookDelivery[] {
  const path = webhookReceiverPathOf(world.scenarioId);
  return world.environment.webhookReceiver
    .deliveries()
    .filter((delivery) => delivery.path.startsWith(path))
    .filter((delivery) => (JSON.parse(delivery.body) as { readonly type?: unknown }).type === eventType);
}
