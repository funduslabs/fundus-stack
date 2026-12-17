import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { NewDelegation } from "../interfaces/NewDelegation.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Inserts a delegation into the transaction's tenant.
 *
 * @returns The delegation, or `undefined` when the user has one for the service already.
 */
export async function insertDelegation(
  transaction: TenantTransaction,
  input: NewDelegation,
): Promise<Delegation | undefined> {
  const [delegation] = await transaction.database
    .insert(identityDelegation)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return delegation;
}
