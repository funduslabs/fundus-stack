import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/** The sort expressions of authenticator apps: creation time in milliseconds, then the id. */
function mfaFactorColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identityMfaFactor.createdAt})`,
    id: sql`${identityMfaFactor.id}::text`,
  };
}

/**
 * Reads the authenticator apps of a user, pending and active, in the sort
 * order, starting after the cursor (keyset pagination).
 */
export async function listMfaFactorRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IMfaFactor[]> {
  const columns = input.sort.map((field) => mfaFactorColumns()[field.field] as SQL);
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
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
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
