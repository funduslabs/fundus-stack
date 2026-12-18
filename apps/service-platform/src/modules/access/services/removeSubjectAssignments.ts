import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { SubjectInTransactionInput } from "../../../interfaces/SubjectInTransactionInput.ts";
import { deleteSubjectAssignmentRows } from "../repositories/deleteSubjectAssignmentRows.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Removes every role and permission of a subject that goes away (a deleted
 * team), with their relationships and `*.unassigned` events.
 */
export async function removeSubjectAssignments(
  context: RequestContext,
  input: SubjectInTransactionInput,
): Promise<void> {
  const assignments = await deleteSubjectAssignmentRows(input.transaction, input.subject);
  if (assignments.length === 0) return;
  const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, input));
  for (const assignment of assignments) {
    await dropAssignment(context, {
      transaction: input.transaction,
      assignment,
      ownerRoleId,
      actor: principalActorOf(context),
    });
  }
}
