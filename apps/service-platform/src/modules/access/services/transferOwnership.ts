import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITransferOwnershipArgs } from "../../../interfaces/ITransferOwnershipArgs.ts";
import { listTargetAssignmentRows } from "../../../repositories/listTargetAssignmentRows.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { deleteAssignment } from "../repositories/deleteAssignment.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { storeAssignment } from "./storeAssignment.ts";

/**
 * Makes a user the only owner of a demo, in the caller's transaction: gives
 * it the built-in role `owner` and takes the role from every other user, team
 * and service account, with `platform.role.assigned` and
 * `platform.role.unassigned` for each. It checks nothing about the caller:
 * only the operations for demos run it, on a demo they create or hand over.
 *
 * @param context - The request.
 * @param input - The transaction, the new owner and the actor of the events.
 * @returns Nothing, or why the `owner` role could not be read.
 */
export async function transferOwnership(
  context: IRequestContext,
  input: ITransferOwnershipArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, userId, actor } = input;
  const ownerRole = await ownerRoleIdOf(context, { transaction });
  if (!ownerRole.isOk) return ownerRole;
  const ownerRoleId = ownerRole.value;
  await storeAssignment(context, {
    transaction,
    kind: "role",
    target: { id: ownerRoleId, shouldIncludeSubteams: false },
    subject: { type: "user", id: userId },
    ownerRoleId,
    actor,
  });
  const assignments = await listTargetAssignmentRows(transaction, {
    kind: "role",
    targetId: ownerRoleId,
    sort: [{ field: "id", direction: "ascending" }],
  });
  for (const { subjectType, subjectId } of assignments) {
    if (subjectType === "user" && subjectId === userId) continue;
    const subject = { type: subjectType, id: subjectId };
    const assignment = await deleteAssignment(transaction, { kind: "role", targetId: ownerRoleId, subject });
    if (assignment !== undefined) {
      await dropAssignment(context, { transaction, assignment, ownerRoleId, actor });
    }
  }
  return ok(undefined);
}
