import { ok } from "node:assert/strict";
import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { postWebhookDelivery } from "./postWebhookDelivery.ts";
import { writeContractState } from "./writeContractState.ts";

/**
 * Delivers an event to the service's webhook endpoint, signed, and keeps
 * the answer as the sweep; the assertion fails when it cannot be posted.
 *
 * @param world - The scenario's world, which keeps the answer.
 * @param options - The service's settings with its webhook endpoint.
 * @param delivery - The event and the `webhook-id` it is delivered with.
 */
export async function deliverDeletionEvent(
  world: IExchangeWorld,
  options: IContractSteps,
  delivery: { readonly event: IEventEnvelope; readonly id: string },
): Promise<void> {
  const exchange = await postWebhookDelivery({
    world,
    options,
    id: delivery.id,
    body: JSON.stringify(delivery.event),
    signature: "valid",
  });
  ok(exchange.isOk, exchange.isOk ? undefined : exchange.error.detail);
  writeContractState(world, { sweep: [exchange.value] });
}
