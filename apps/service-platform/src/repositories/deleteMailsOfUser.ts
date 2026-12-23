import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { mailMessage } from "../tables/mailMessage.ts";

/**
 * Deletes every waiting mail to a user or an operator, in the transaction
 * that deletes them.
 *
 * @param transaction - The transaction of the tenant or of the operator partition.
 * @param userId - The user or operator.
 */
export async function deleteMailsOfUser(transaction: ITenantTransaction, userId: string): Promise<void> {
  await transaction.database
    .delete(mailMessage)
    .where(and(eq(mailMessage.tenantId, transaction.tenantId), eq(mailMessage.userId, userId)));
}
