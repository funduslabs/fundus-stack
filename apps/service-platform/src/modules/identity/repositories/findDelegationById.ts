import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationIdInput } from "../interfaces/DelegationIdInput.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Reads one delegation of a user by id, expired or not.
 */
export async function findDelegationById(
  transaction: TenantTransaction,
  input: DelegationIdInput,
): Promise<Delegation | undefined> {
  const [delegation] = await transaction.database
    .select()
    .from(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.id, input.delegationId),
      ),
    )
    .limit(1);
  return delegation;
}
