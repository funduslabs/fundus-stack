import type { IFakeDeletion } from "../interfaces/IFakeDeletion.ts";
import type { IFakeDeletionEventType } from "../interfaces/IFakeDeletionEventType.ts";

/** The `deletion-confirmations` resource of the product's part in a deletion. */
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
