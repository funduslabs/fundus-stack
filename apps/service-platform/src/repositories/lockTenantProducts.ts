import { sql } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";

/**
 * Takes the lock that serialises everything that changes which products a
 * tenant has enabled (an operator enabling or disabling one, a replica's
 * `syncEnabledProducts`) until the transaction ends. Whoever holds it
 * reads the rows of `registry_enabled_product` and queues the matching
 * SpiceDB changes in the outbox, so the queue follows the rows: a disable
 * is never overtaken by a replica that read the row before it.
 *
 * @param transaction - The tenant transaction that holds the advisory lock until it ends.
 */
export async function lockTenantProducts(transaction: ITenantTransaction): Promise<void> {
  await transaction.database.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`registry_enabled_product:${transaction.tenantId}`}, 0))`,
  );
}
