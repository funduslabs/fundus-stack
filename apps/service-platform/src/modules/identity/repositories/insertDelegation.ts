import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { INewDelegation } from "../interfaces/INewDelegation.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Inserts a delegation into the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The columns of the new delegation except its tenant.
 * @returns The delegation, or `undefined` when the user has one for the service already.
 */
export async function insertDelegation(
  transaction: ITenantTransaction,
  input: INewDelegation,
): Promise<IDelegation | undefined> {
  const [delegation] = await transaction.database
    .insert(identityDelegation)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return delegation;
}
