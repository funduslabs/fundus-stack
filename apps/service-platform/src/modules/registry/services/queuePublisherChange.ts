import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { IQueuePublisherChangeArgs } from "../interfaces/IQueuePublisherChangeArgs.ts";
import { toEventPublisherRelationship } from "./toEventPublisherRelationship.ts";

/**
 * Queues in the outbox, in the caller's transaction, that another service
 * account delivers the events of a customer service of the transaction's
 * tenant. The same account on both sides changes nothing.
 *
 * @param transaction - The caller's transaction of the tenant, which writes to the outbox.
 * @param input - The service account before and after the change; `null` is none.
 */
export async function queuePublisherChange(
  transaction: ITenantTransaction,
  input: IQueuePublisherChangeArgs,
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
