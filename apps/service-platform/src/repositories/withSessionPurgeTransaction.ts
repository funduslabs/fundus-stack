import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { SESSION_PURGE_SETTING } from "../constants/SESSION_PURGE_SETTING.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the session purge worker in a transaction marked with
 * `app.session_purge` (`SET LOCAL`), which the row-level security of
 * sessions and sign-ins admits to the rows of every tenant, for reading and
 * deleting them only (`sessionPurgePolicies`). Only the worker's
 * repositories use it, and they delete expired rows only.
 *
 * @param work - What runs in the marked transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withSessionPurgeTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${SESSION_PURGE_SETTING}, 'on', true)`);
    return work(database);
  });
}
