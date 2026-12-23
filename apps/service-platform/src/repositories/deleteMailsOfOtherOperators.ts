import { and, eq, isNotNull, notInArray } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { mailMessage } from "../tables/mailMessage.ts";

/**
 * Deletes the waiting mails of every operator that is no longer configured,
 * in a transaction of the operator partition.
 *
 * @param transaction - The transaction of the operator partition.
 * @param retainedIds - The ids of the configured operators.
 */
export async function deleteMailsOfOtherOperators(
  transaction: ITenantTransaction,
  retainedIds: ReadonlySet<string>,
): Promise<void> {
  const conditions = [eq(mailMessage.tenantId, transaction.tenantId), isNotNull(mailMessage.userId)];
  if (retainedIds.size > 0) conditions.push(notInArray(mailMessage.userId, [...retainedIds]));
  await transaction.database.delete(mailMessage).where(and(...conditions));
}
