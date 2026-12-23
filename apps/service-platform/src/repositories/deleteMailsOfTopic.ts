import { and, eq, inArray } from "drizzle-orm";
import type { IDeleteMailsOfTopicArgs } from "../interfaces/IDeleteMailsOfTopicArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { mailMessage } from "../tables/mailMessage.ts";

/**
 * Deletes the waiting mails of a kind about the given topics, in the
 * transaction in which their credential stops working: a sign-in that ended,
 * an invitation accepted or revoked.
 *
 * @param transaction - The transaction of the tenant or of the operator partition.
 * @param input - The kind and the topics.
 */
export async function deleteMailsOfTopic(
  transaction: ITenantTransaction,
  input: IDeleteMailsOfTopicArgs,
): Promise<void> {
  if (input.topics.length === 0) return;
  await transaction.database
    .delete(mailMessage)
    .where(
      and(
        eq(mailMessage.tenantId, transaction.tenantId),
        eq(mailMessage.kind, input.kind),
        inArray(mailMessage.topic, [...input.topics]),
      ),
    );
}
