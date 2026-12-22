import { sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Lets only one transaction at a time add or remove folders and secrets of
 * the tenant, until it ends: the number of entries stays below its limit,
 * and nothing is created in a folder that is being deleted.
 *
 * @param transaction - The transaction that holds the lock.
 */
export async function lockSecretEntries(transaction: ITenantTransaction): Promise<void> {
  await transaction.database.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`secrets_entries:${transaction.tenantId}`}, 0))`,
  );
}
