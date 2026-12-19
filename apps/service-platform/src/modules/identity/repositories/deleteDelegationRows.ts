import { and, eq, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IDelegationsFilter } from "../interfaces/IDelegationsFilter.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Deletes the delegations of a user, to a service, or both.
 *
 * @param transaction - The transaction of the tenant whose delegations are deleted.
 * @param input - The user, the service and the latest creation time to match; absent ones match all.
 * @returns The deleted delegations, oldest first.
 */
export async function deleteDelegationRows(
  transaction: ITenantTransaction,
  input: IDelegationsFilter,
): Promise<IDelegation[]> {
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
