import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRestoreOwnershipArgs } from "../../../interfaces/IRestoreOwnershipArgs.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { listTargetAssignmentRows } from "../../../repositories/listTargetAssignmentRows.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { toAssignmentRelationship } from "./toAssignmentRelationship.ts";

/**
 * Queues the relationship that makes a user the owner of a demo once more, as
 * the outbox may have given it up, in the caller's transaction. Only for the
 * user who is the owner now; it changes no assignment and emits no event.
 *
 * @param context - The request.
 * @param input - The transaction and the user.
 * @returns Whether the user is the owner, or why the `owner` role could not be read.
 */
export async function restoreOwnership(
  context: IRequestContext,
  input: IRestoreOwnershipArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { transaction, userId } = input;
  const ownerRole = await ownerRoleIdOf(context, { transaction });
  if (!ownerRole.isOk) return ownerRole;
  const assignments = await listTargetAssignmentRows(transaction, {
    kind: "role",
    targetId: ownerRole.value,
    sort: [{ field: "id", direction: "ascending" }],
  });
  const assignment = assignments.find(
    ({ subjectType, subjectId }) => subjectType === "user" && subjectId === userId,
  );
  if (assignment === undefined) return ok(false);
  const relationship = toAssignmentRelationship({ assignment, ownerRoleId: ownerRole.value });
  await enqueueRelationshipWrite(transaction, { updates: [{ operation: "touch", relationship }] });
  return ok(true);
}
