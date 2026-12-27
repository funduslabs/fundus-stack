import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IReceivedEvent } from "../interfaces/IReceivedEvent.ts";

/**
 * The `IEventEnvelope` of a delivered event, as the platform forwards it:
 * the platform's id and the tenant of the producer's token.
 *
 * @param event - The stored event.
 * @returns The envelope consumers and streams receive.
 */
export function toEventEnvelope(event: IReceivedEvent): IEventEnvelope {
  return {
    id: event.id,
    type: event.payload.type,
    tenantId: event.tenantId,
    actor: event.payload.actor,
    occurredAt: event.payload.occurredAt,
    data: event.payload.data,
    ...(event.payload.audience === undefined ? {} : { audience: event.payload.audience }),
  };
}
