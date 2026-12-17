import { and, asc, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { SubjectAssignmentsInput } from "../interfaces/SubjectAssignmentsInput.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * The direct assignments of one kind of a subject, by target id.
 */
export async function listSubjectAssignmentRows(
  transaction: TenantTransaction,
  input: Omit<SubjectAssignmentsInput, "transaction">,
): Promise<Assignment[]> {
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
