import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationSubjectInput } from "../interfaces/DelegationSubjectInput.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Reads the delegation of a user to a service, expired or not.
 */
export async function findDelegation(
  transaction: TenantTransaction,
  input: DelegationSubjectInput,
): Promise<Delegation | undefined> {
  const [delegation] = await transaction.database
    .select()
    .from(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.service, input.service),
      ),
    );
  return delegation;
}
