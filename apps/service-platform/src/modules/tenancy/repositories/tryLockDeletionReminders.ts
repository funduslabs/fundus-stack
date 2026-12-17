import { sql } from "drizzle-orm";
import type { PlatformTransaction } from "../../../shared/database/interfaces/PlatformTransaction.ts";

/**
 * Takes the lock of the reminders until the transaction ends, so one replica
 * sends them; `false` when another holds it.
 */
export async function tryLockDeletionReminders(database: PlatformTransaction): Promise<boolean> {
  const [row] = await database.execute<{ locked: boolean }>(
    sql`select pg_try_advisory_xact_lock(hashtextextended('deletion_reminders', 0)) as locked`,
  );
  return row?.locked === true;
}
