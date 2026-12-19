import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IStoredTenantAuthority } from "../interfaces/IStoredTenantAuthority.ts";
import { trustTenantAuthority } from "../tables/trustTenantAuthority.ts";

/**
 * Stores the authority of the transaction's tenant unless it has one: of
 * replicas that create one at the same time, the first wins and the others
 * read it.
 *
 * @param transaction - The transaction of the tenant the authority belongs to.
 * @param authority - The certificate and the encrypted private key to store.
 */
export async function insertTenantAuthority(
  transaction: ITenantTransaction,
  authority: IStoredTenantAuthority,
): Promise<void> {
  await transaction.database.insert(trustTenantAuthority).values(authority).onConflictDoNothing();
}
