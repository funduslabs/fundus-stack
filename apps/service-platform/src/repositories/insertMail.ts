import { and, eq } from "drizzle-orm";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { mailMessage } from "../tables/mailMessage.ts";

/**
 * Queues a mail in the transaction of the change it belongs to, due at once.
 * A waiting mail of the same kind and topic (an older code of the same
 * sign-in, the old link of an invitation) is deleted first: it is replaced.
 *
 * @param transaction - The transaction of the tenant or of the operator partition.
 * @param row - The mail, its content encrypted.
 */
export async function insertMail(transaction: ITenantTransaction, row: IQueuedMailRow): Promise<void> {
  if (row.topic !== null) {
    await transaction.database
      .delete(mailMessage)
      .where(
        and(
          eq(mailMessage.tenantId, transaction.tenantId),
          eq(mailMessage.kind, row.kind),
          eq(mailMessage.topic, row.topic),
        ),
      );
  }
  await transaction.database.insert(mailMessage).values({ ...row, tenantId: transaction.tenantId });
}
