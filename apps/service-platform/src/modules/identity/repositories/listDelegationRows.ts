import { and, asc, desc, eq, gt, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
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
 */
export async function listDelegationRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IDelegation[]> {
  const columns = input.sort.map((field) => delegationColumns()[field.field] as SQL);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value: field.field === "id" ? input.cursor?.[index] : sql`${input.cursor?.[index]}::timestamptz`,
          })),
        );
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
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}
