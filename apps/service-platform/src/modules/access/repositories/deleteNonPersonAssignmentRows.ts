import { and, eq, inArray, ne } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IDeleteNonPersonAssignmentRowsArgs } from "../../../interfaces/IDeleteNonPersonAssignmentRowsArgs.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes the direct assignments of these permissions to service accounts
 * and teams in the transaction's tenant and returns them.
 *
 * @param transaction - The transaction of the tenant whose assignments are deleted.
 * @param input - The ids of the permissions that only users may hold.
 * @returns The deleted assignments, empty when there were none.
 */
export async function deleteNonPersonAssignmentRows(
  transaction: ITenantTransaction,
  input: IDeleteNonPersonAssignmentRowsArgs,
): Promise<IAssignment[]> {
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
