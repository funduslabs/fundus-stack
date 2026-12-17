import { and, eq, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Delegation } from "../interfaces/Delegation.ts";
import type { DelegationsFilter } from "../interfaces/DelegationsFilter.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Deletes the delegations of a user, to a service, or both.
 *
 * @returns The deleted delegations, oldest first.
 */
export async function deleteDelegationRows(
  transaction: TenantTransaction,
  input: DelegationsFilter,
): Promise<Delegation[]> {
  const deleted = await transaction.database
    .delete(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        input.userId === undefined ? undefined : eq(identityDelegation.userId, input.userId),
        input.service === undefined ? undefined : eq(identityDelegation.service, input.service),
        input.createdUntil === undefined ? undefined : lte(identityDelegation.createdAt, input.createdUntil),
      ),
    )
    .returning();
  return deleted.toSorted(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id),
  );
}
