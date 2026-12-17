import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes every assignment of a subject and returns them.
 */
export async function deleteSubjectAssignmentRows(
  transaction: TenantTransaction,
  subject: AssignmentSubject,
): Promise<Assignment[]> {
  return transaction.database
    .delete(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.subjectType, subject.type),
        eq(accessAssignment.subjectId, subject.id),
      ),
    )
    .returning();
}
