import { sql } from "drizzle-orm";
import { outboxDispatcherSetting } from "../constants/outboxDispatcherSetting.ts";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { PlatformTransaction } from "../interfaces/PlatformTransaction.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the outbox dispatcher in a transaction marked with
 * `app.outbox_dispatcher` (`SET LOCAL`), which the outbox's row-level
 * security admits to the messages of every tenant. Only the outbox
 * repositories use it.
 */
export function withOutboxDispatcherTransaction<TResult>(
  context: DatabaseContext,
  work: (database: PlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${outboxDispatcherSetting}, 'on', true)`);
    return work(database);
  });
}
