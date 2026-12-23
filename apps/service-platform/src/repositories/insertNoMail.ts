import { sql } from "drizzle-orm";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";

/**
 * Sends the statements of `insertMail` to the database, but writes no row:
 * for a sign-in of an address that gets no mail, so its answer takes as long
 * as one that queues a mail.
 *
 * @param transaction - The transaction of the tenant or of the operator partition.
 * @param row - The mail that is not queued.
 */
export async function insertNoMail(transaction: ITenantTransaction, row: IQueuedMailRow): Promise<void> {
  const { tenantId } = transaction;
  if (row.topic !== null) {
    await transaction.database.execute(sql`
      delete from platform.mail_message
      where tenant_id = ${tenantId} and kind = ${row.kind} and topic = ${row.topic} and false`);
  }
  await transaction.database.execute(sql`
    insert into platform.mail_message (tenant_id, id, kind, user_id, topic, content, language, expires_at)
    select ${tenantId}, ${row.id}, ${row.kind}, ${row.userId}, ${row.topic}, ${row.content}, ${row.language},
      ${row.expiresAt.toISOString()}
    where false`);
}
