import type { IJsonApiResource } from "@fundusstack/server";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";
import type { DeletionEventType } from "../interfaces/DeletionEventType.ts";

/**
 * Turns the confirmation of a service into its `deletion-confirmations`
 * resource; `confirmedAt` is `null` while the platform waits for it.
 */
export function toDeletionConfirmationResource(
  eventType: DeletionEventType,
  confirmation: DeletionConfirmation,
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
