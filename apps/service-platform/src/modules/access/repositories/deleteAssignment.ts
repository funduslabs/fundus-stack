import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { AssignmentKeyInput } from "../interfaces/AssignmentKeyInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { assignmentKeyCondition } from "./assignmentKeyCondition.ts";

/**
 * Deletes one assignment and returns it; `undefined` when the subject did
 * not hold it.
 */
export async function deleteAssignment(
  transaction: TenantTransaction,
  input: AssignmentKeyInput,
): Promise<Assignment | undefined> {
  const [row] = await transaction.database
    .delete(accessAssignment)
    .where(assignmentKeyCondition(transaction, input))
    .returning();
  return row;
}
