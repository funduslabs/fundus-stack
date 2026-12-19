import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { MANIFEST_WORKER_SETTING } from "../constants/MANIFEST_WORKER_SETTING.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the manifest worker of the customer services in a
 * transaction marked with `app.manifest_worker` (`SET LOCAL`), which the
 * customer services' row-level security admits to the services of every
 * tenant. Only the worker's claim uses it; each reading is recorded in a
 * tenant transaction.
 *
 * @param work - What runs in the marked transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withManifestWorkerTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${MANIFEST_WORKER_SETTING}, 'on', true)`);
    return work(database);
  });
}
