import { and, eq, gt, sql, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/** The sort expressions of delegations: creation time in milliseconds, then the id. */
function delegationColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identityDelegation.createdAt})`,
    id: sql`${identityDelegation.id}::text`,
  };
}

/**
 * Reads the delegations of a user that have not expired, in the sort
 * order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The user, the sort order, the cursor and the page size.
 * @returns At most one page of delegations.
 */
export async function listDelegationRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IDelegation[]> {
  const { after, orderBy } = sortConditionsOf(input, delegationColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.subjectId),
        gt(identityDelegation.expiresAt, new Date()),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
