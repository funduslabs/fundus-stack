import type { IJsonApiResource } from "@fundusstack/server";
import type { IReceivedEvent } from "../interfaces/IReceivedEvent.ts";

/**
 * Turns a delivered event into its `events` resource.
 */
export function toEventResource(event: IReceivedEvent): IJsonApiResource {
  return {
    type: "events",
    id: event.id,
    attributes: {
      type: event.payload.type,
      tenantId: event.tenantId,
      actor: event.payload.actor,
      occurredAt: event.payload.occurredAt,
      data: event.payload.data,
      ...(event.payload.audience === undefined ? {} : { audience: event.payload.audience }),
      receivedAt: event.receivedAt.toISOString(),
    },
  };
}
