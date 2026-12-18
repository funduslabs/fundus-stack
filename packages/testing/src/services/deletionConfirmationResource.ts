import type { FakeDeletion } from "../interfaces/FakeDeletion.ts";
import type { FakeDeletionEventType } from "../interfaces/FakeDeletionEventType.ts";

/** The `deletion-confirmations` resource of the product's part in a deletion. */
export function deletionConfirmationResource(
  service: string,
  eventType: FakeDeletionEventType,
  deletion: FakeDeletion,
): unknown {
  return {
    type: "deletion-confirmations",
    id: deletion.id,
    attributes: { service, eventType, confirmedAt: deletion.confirmedAt },
  };
}
