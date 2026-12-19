import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { IListSubjectAssignmentsArgs } from "../interfaces/IListSubjectAssignmentsArgs.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * The direct assignments of one kind of a subject, by target id.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The subject and the kind of assignment (role or permission).
 * @returns The assignments, sorted by target id.
 */
export async function listSubjectAssignmentRows(
  transaction: ITenantTransaction,
  input: Omit<IListSubjectAssignmentsArgs, "transaction">,
): Promise<IAssignment[]> {
  return transaction.database
    .select()
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, input.kind),
        eq(accessAssignment.subjectType, input.subject.type),
        eq(accessAssignment.subjectId, input.subject.id),
      ),
    )
    .orderBy(asc(accessAssignment.targetId));
}
