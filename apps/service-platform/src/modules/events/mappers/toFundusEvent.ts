import type { FundusEvent } from "@fundusstack/core";
import { eventSourceOf } from "./eventSourceOf.ts";
import type { ReceivedEvent } from "../interfaces/ReceivedEvent.ts";

/**
 * The `FundusEvent` of a delivered event, as the platform forwards it:
 * the product's id, its tenant and `source: fundus-<slug>`.
 */
export function toFundusEvent(event: ReceivedEvent): FundusEvent {
  return {
    id: event.id,
    type: event.payload.type,
    source: eventSourceOf(event.product),
    tenantId: event.tenantId,
    actor: event.payload.actor as unknown as FundusEvent["actor"],
    occurredAt: event.payload.occurredAt,
    data: event.payload.data,
    ...(event.payload.audience === undefined
      ? {}
      : { audience: event.payload.audience as unknown as NonNullable<FundusEvent["audience"]> }),
  };
}
