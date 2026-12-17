import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { PublisherChangeInput } from "../interfaces/PublisherChangeInput.ts";
import { toEventPublisherRelationship } from "../mappers/toEventPublisherRelationship.ts";

/**
 * Queues in the outbox, in the caller's transaction, that another service
 * account delivers the events of a customer service of the transaction's
 * tenant. The same account on both sides changes nothing.
 */
export async function queuePublisherChange(
  transaction: TenantTransaction,
  input: PublisherChangeInput,
): Promise<void> {
  const { tenantId } = transaction;
  if (input.from === input.to) return;
  await enqueueRelationshipWrite(transaction, {
    updates: [
      ...(input.from === null
        ? []
        : [
            {
              operation: "delete" as const,
              relationship: toEventPublisherRelationship({ tenantId, serviceAccountId: input.from }),
            },
          ]),
      ...(input.to === null
        ? []
        : [
            {
              operation: "touch" as const,
              relationship: toEventPublisherRelationship({ tenantId, serviceAccountId: input.to }),
            },
          ]),
    ],
  });
}
