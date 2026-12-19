import type { IJsonApiResource } from "@fundusstack/server";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import type { IDeletionEventType } from "../interfaces/IDeletionEventType.ts";

/**
 * Turns the confirmation of a service into its `deletion-confirmations`
 * resource; `confirmedAt` is `null` while the platform waits for it.
 */
export function toDeletionConfirmationResource(
  eventType: IDeletionEventType,
  confirmation: IDeletionConfirmation,
): IJsonApiResource {
  return {
    type: "deletion-confirmations",
    id: confirmation.id,
    attributes: {
      service: confirmation.service,
      eventType,
      confirmedAt: confirmation.confirmedAt?.toISOString() ?? null,
    },
  };
}
