import { sql } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { PlatformTransaction } from "../interfaces/PlatformTransaction.ts";
import { productDeletionSetting } from "../constants/productDeletionSetting.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Runs work of the deletion workers in a transaction marked with
 * `app.product_deletion` (`SET LOCAL`), which the row-level security of
 * `registry_product_deletion` admits to the rows of every tenant, for
 * reading only. Changes happen in the tenant's own transaction.
 */
export function withProductDeletionTransaction<TResult>(
  context: DatabaseContext,
  work: (database: PlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${productDeletionSetting}, 'on', true)`);
    return work(database);
  });
}
