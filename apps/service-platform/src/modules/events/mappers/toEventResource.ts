import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { ReceivedEvent } from "../interfaces/ReceivedEvent.ts";
import { eventSourceOf } from "./eventSourceOf.ts";

/**
 * Turns a delivered event into its `events` resource.
 */
export function toEventResource(event: ReceivedEvent): JsonApiResource {
  return {
    type: "events",
    id: event.id,
    attributes: {
      type: event.payload.type,
      source: eventSourceOf(event.product),
      tenantId: event.tenantId,
      actor: event.payload.actor,
      occurredAt: event.payload.occurredAt,
      data: event.payload.data,
      ...(event.payload.audience === undefined ? {} : { audience: event.payload.audience }),
      receivedAt: event.receivedAt.toISOString(),
    },
  };
}
