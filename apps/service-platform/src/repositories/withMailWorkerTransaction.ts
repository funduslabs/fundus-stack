import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { MAIL_WORKER_SETTING } from "../constants/MAIL_WORKER_SETTING.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the mail worker in a transaction marked with
 * `app.mail_worker` (`SET LOCAL`), which the row-level security of the mail
 * queue admits to the mails of every tenant and of the operators. Only the
 * worker's repositories use it.
 *
 * @param work - What runs in the marked transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withMailWorkerTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${MAIL_WORKER_SETTING}, 'on', true)`);
    return work(database);
  });
}
