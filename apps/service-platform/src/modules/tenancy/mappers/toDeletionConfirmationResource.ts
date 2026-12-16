import type { JsonApiResource } from "@fundusstack/server";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";

/**
 * Turns a confirmation of a service into its `deletion-confirmations`
 * resource. Only confirmations that were given are shown.
 */
export function toDeletionConfirmationResource(confirmation: DeletionConfirmation): JsonApiResource {
  return {
    type: "deletion-confirmations",
    id: confirmation.id,
    attributes: {
      service: confirmation.service,
      eventType: "platform.tenant.purge_due",
      confirmedAt: confirmation.confirmedAt?.toISOString(),
    },
  };
}
