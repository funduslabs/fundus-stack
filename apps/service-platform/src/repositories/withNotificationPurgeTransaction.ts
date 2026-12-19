import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { notificationPurgeSetting } from "../constants/notificationPurgeSetting.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the notification purge worker in a transaction marked with
 * `app.notification_purge` (`SET LOCAL`), which the row-level security of
 * notifications admits to the rows of every tenant, for reading and deleting
 * them only (`notificationPurgePolicies`). Only the worker's repository uses
 * it, and it deletes expired rows only.
 */
export function withNotificationPurgeTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${notificationPurgeSetting}, 'on', true)`);
    return work(database);
  });
}
