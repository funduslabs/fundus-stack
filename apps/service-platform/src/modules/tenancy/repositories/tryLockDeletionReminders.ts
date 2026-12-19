import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";

/**
 * Takes the lock of the reminders until the transaction ends, so one replica
 * sends them; `false` when another holds it.
 *
 * @param database - The transaction that holds the advisory lock until it ends.
 * @returns Whether this transaction got the lock.
 */
export async function tryLockDeletionReminders(database: IPlatformTransaction): Promise<boolean> {
  const [row] = await database.execute<{ isLocked: boolean }>(
    sql`select pg_try_advisory_xact_lock(hashtextextended('deletion_reminders', 0)) as "isLocked"`,
  );
  return row?.isLocked === true;
}
