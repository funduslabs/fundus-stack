import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { StoredTenantAuthority } from "../interfaces/StoredTenantAuthority.ts";
import { trustTenantAuthority } from "../tables/trustTenantAuthority.ts";

/**
 * Stores the authority of the transaction's tenant unless it has one: of
 * replicas that create one at the same time, the first wins and the others
 * read it.
 */
export async function insertTenantAuthority(
  transaction: TenantTransaction,
  authority: StoredTenantAuthority,
): Promise<void> {
  await transaction.database.insert(trustTenantAuthority).values(authority).onConflictDoNothing();
}
