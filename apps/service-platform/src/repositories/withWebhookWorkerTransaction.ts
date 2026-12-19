import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { WEBHOOK_WORKER_SETTING } from "../constants/WEBHOOK_WORKER_SETTING.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the webhook delivery worker in a transaction marked with
 * `app.webhook_worker` (`SET LOCAL`), which the deliveries' row-level
 * security admits to the deliveries of every tenant. Only the worker's
 * repositories (claim, purge) use it; each attempt itself runs in a tenant
 * transaction.
 *
 * @param work - What runs in the marked transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withWebhookWorkerTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${WEBHOOK_WORKER_SETTING}, 'on', true)`);
    return work(database);
  });
}
