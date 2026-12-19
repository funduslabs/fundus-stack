import { sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { PRODUCT_DELETION_SETTING } from "../constants/PRODUCT_DELETION_SETTING.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the deletion workers in a transaction marked with
 * `app.product_deletion` (`SET LOCAL`), which the row-level security of
 * `registry_product_deletion` admits to the rows of every tenant, for
 * reading only. Changes happen in the tenant's own transaction.
 *
 * @param work - What runs in the marked transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withProductDeletionTransaction<TResult>(
  work: (database: IPlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${PRODUCT_DELETION_SETTING}, 'on', true)`);
    return work(database);
  });
}
