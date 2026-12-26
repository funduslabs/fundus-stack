import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IRemoveSubjectAssignmentsArgs } from "../../../interfaces/IRemoveSubjectAssignmentsArgs.ts";
import { deleteSubjectAssignmentRows } from "../repositories/deleteSubjectAssignmentRows.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";

/**
 * Removes every role and permission of a subject that goes away (a deleted
 * team), with their relationships and `*.unassigned` events.
 *
 * @param context - The request.
 * @param input - The subject and the transaction.
 * @returns Nothing, or why the tenant's `owner` role could not be read; the caller rolls its transaction back on it.
 */
export async function removeSubjectAssignments(
  context: IRequestContext,
  input: IRemoveSubjectAssignmentsArgs,
): Promise<IResult<void, IRequestError>> {
  const assignments = await deleteSubjectAssignmentRows(input.transaction, input.subject);
  if (assignments.length === 0) return ok(undefined);
  const ownerRoleId = await ownerRoleIdOf(context, input);
  if (!ownerRoleId.isOk) return ownerRoleId;
  for (const assignment of assignments) {
    await dropAssignment(context, {
      transaction: input.transaction,
      assignment,
      ownerRoleId: ownerRoleId.value,
      actor: principalActorOf(context),
    });
  }
  return ok(undefined);
}
