import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import type { IDeletionEventType } from "../interfaces/IDeletionEventType.ts";

/**
 * Turns the confirmation of a service into its `deletion-confirmations`
 * resource; `confirmedAt` is `null` while the platform waits for it.
 *
 * @param eventType - The deletion event the service confirms, tenant or product.
 * @param confirmation - The stored confirmation of the service.
 * @returns The JSON:API resource of the confirmation.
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
