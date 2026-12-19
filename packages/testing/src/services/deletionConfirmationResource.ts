import type { IFakeDeletion } from "../interfaces/IFakeDeletion.ts";
import type { IFakeDeletionEventType } from "../interfaces/IFakeDeletionEventType.ts";

/**
 * The `deletion-confirmations` resource of the product's part in a deletion.
 *
 * @param service - The name of the product's service that confirmed its part.
 * @param eventType - The deletion event the confirmation answers.
 * @param deletion - The recorded deletion, whose id and confirmation time the resource carries.
 * @returns The JSON:API resource object, ready to serialise.
 */
export function deletionConfirmationResource(
  service: string,
  eventType: IFakeDeletionEventType,
  deletion: IFakeDeletion,
): unknown {
  return {
    type: "deletion-confirmations",
    id: deletion.id,
    attributes: { service, eventType, confirmedAt: deletion.confirmedAt },
  };
}
