import { and, eq, inArray, ne } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { PermissionIdsInput } from "../../../shared/authorization/interfaces/PermissionIdsInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes the direct assignments of these permissions to service accounts
 * and teams in the transaction's tenant and returns them.
 */
export async function deleteNonPersonAssignmentRows(
  transaction: TenantTransaction,
  input: PermissionIdsInput,
): Promise<Assignment[]> {
  if (input.permissionIds.length === 0) return [];
  return transaction.database
    .delete(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "permission"),
        inArray(accessAssignment.targetId, [...input.permissionIds]),
        ne(accessAssignment.subjectType, "user"),
      ),
    )
    .returning();
}
