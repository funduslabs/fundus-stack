import { eq } from "drizzle-orm";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Every role and permission given directly to a user, team or service account
 * of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant.
 * @returns The assignments.
 */
export async function listAssignmentRows(transaction: ITenantTransaction): Promise<IAssignment[]> {
  return transaction.database
    .select()
    .from(accessAssignment)
    .where(eq(accessAssignment.tenantId, transaction.tenantId))
    .orderBy(accessAssignment.kind, accessAssignment.targetId, accessAssignment.subjectId);
}
