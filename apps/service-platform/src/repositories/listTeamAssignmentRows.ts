import { and, asc, eq, inArray } from "drizzle-orm";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { ISubjectTeamIds } from "../interfaces/ISubjectTeamIds.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * The roles and permissions given directly to any of some teams, in one query.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The teams; none queries nothing.
 * @returns The assignments, sorted by target id.
 */
export async function listTeamAssignmentRows(
  transaction: ITenantTransaction,
  input: ISubjectTeamIds,
): Promise<IAssignment[]> {
  if (input.teamIds.length === 0) return [];
  return transaction.database
    .select()
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.subjectType, "team"),
        inArray(accessAssignment.subjectId, [...input.teamIds]),
      ),
    )
    .orderBy(asc(accessAssignment.targetId));
}
