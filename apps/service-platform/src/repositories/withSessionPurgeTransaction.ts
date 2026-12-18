import { sql } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { PlatformTransaction } from "../interfaces/PlatformTransaction.ts";
import { sessionPurgeSetting } from "../constants/sessionPurgeSetting.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the session purge worker in a transaction marked with
 * `app.session_purge` (`SET LOCAL`), which the row-level security of
 * sessions and sign-ins admits to the rows of every tenant, for reading and
 * deleting them only (`sessionPurgePolicies`). Only the worker's
 * repositories use it, and they delete expired rows only.
 */
export function withSessionPurgeTransaction<TResult>(
  context: DatabaseContext,
  work: (database: PlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${sessionPurgeSetting}, 'on', true)`);
    return work(database);
  });
}
