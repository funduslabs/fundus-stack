import { sql } from "drizzle-orm";
import { OUTBOX_DISPATCHER_SETTING } from "../constants/OUTBOX_DISPATCHER_SETTING.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the outbox dispatcher in a transaction marked with
 * `app.outbox_dispatcher` (`SET LOCAL`), which the outbox's row-level
 * security admits to the messages of every tenant. Only the outbox
 * repositories use it.
 *
 * @param work - What runs in the marked transaction.
 * @param pool - Where the transaction gets its connection: the pool, or the connection of a job.
 * @returns What the work returns, once the transaction is committed.
 */
export function withOutboxDispatcherTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
  pool: IPlatformDatabase = useDatabase(),
): Promise<TResult> {
  return pool.transaction(async (database) => {
    await database.execute(sql`select set_config(${OUTBOX_DISPATCHER_SETTING}, 'on', true)`);
    return work(database);
  });
}
