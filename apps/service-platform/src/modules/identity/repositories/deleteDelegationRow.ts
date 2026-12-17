import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Deletes one delegation of a user.
 *
 * @returns The deleted delegation, or `undefined` when the user has none with this id.
 */
export async function deleteDelegationRow(
  transaction: TenantTransaction,
  input: DelegationIdInput,
): Promise<Delegation | undefined> {
  const [delegation] = await transaction.database
    .delete(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.id, input.delegationId),
      ),
    )
    .returning();
  return delegation;
}
