import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IAssignmentSubject } from "../../../interfaces/IAssignmentSubject.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes every assignment of a subject and returns them.
 *
 * @param transaction - The transaction of the tenant whose assignments are deleted.
 * @param subject - The user, team or service account that loses its roles and permissions.
 * @returns The deleted assignments, empty when the subject held none.
 */
export async function deleteSubjectAssignmentRows(
  transaction: ITenantTransaction,
  subject: IAssignmentSubject,
): Promise<IAssignment[]> {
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
