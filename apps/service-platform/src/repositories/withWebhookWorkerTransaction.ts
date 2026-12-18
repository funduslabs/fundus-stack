import { sql } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { PlatformTransaction } from "../interfaces/PlatformTransaction.ts";
import { webhookWorkerSetting } from "../constants/webhookWorkerSetting.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the webhook delivery worker in a transaction marked with
 * `app.webhook_worker` (`SET LOCAL`), which the deliveries' row-level
 * security admits to the deliveries of every tenant. Only the worker's
 * repositories (claim, purge) use it; each attempt itself runs in a tenant
 * transaction.
 */
export function withWebhookWorkerTransaction<TResult>(
  context: DatabaseContext,
  work: (database: PlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${webhookWorkerSetting}, 'on', true)`);
    return work(database);
  });
}
