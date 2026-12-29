import { and, asc, eq, inArray } from "drizzle-orm";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IPrincipalIds } from "../../../interfaces/IPrincipalIds.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * The roles and permissions given directly to any of some users and service accounts, in one query.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The users and service accounts; none queries nothing.
 * @returns The assignments, sorted by target id.
 */
export async function listPrincipalAssignmentRows(
  transaction: ITenantTransaction,
  input: IPrincipalIds,
): Promise<IAssignment[]> {
  if (input.principalIds.length === 0) return [];
  return transaction.database
    .select()
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        inArray(accessAssignment.subjectType, ["user", "service_account"]),
        inArray(accessAssignment.subjectId, [...input.principalIds]),
      ),
    )
    .orderBy(asc(accessAssignment.targetId));
}
