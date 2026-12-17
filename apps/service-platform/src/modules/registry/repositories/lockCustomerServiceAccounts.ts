import { sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * Serialises, until the transaction ends, every change of which service
 * account belongs to which customer service of the transaction's tenant, so
 * that a taken account is answered as such and not as a broken constraint.
 */
export async function lockCustomerServiceAccounts(transaction: TenantTransaction): Promise<void> {
  await transaction.database.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`registry_customer_service_account:${transaction.tenantId}`}, 0))`,
  );
}
