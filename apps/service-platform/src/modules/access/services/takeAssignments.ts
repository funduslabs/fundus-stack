import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IChangeAssignments } from "../../../interfaces/IChangeAssignments.ts";
import type { ITakenAssignments } from "../../../interfaces/ITakenAssignments.ts";
import { deleteAssignment } from "../repositories/deleteAssignment.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { dropAssignment } from "./dropAssignment.ts";
import { resolveAssignmentTargets } from "./resolveAssignmentTargets.ts";

/**
 * Takes roles or permissions from a subject inside the caller's
 * transaction; ones it does not hold directly are ignored. The caller must
 * hold everything they confer (`403` `permission_not_held`); each removal
 * emits `platform.role.unassigned` or `platform.permission.unassigned`. What the subject
 * holds another way stays. The caller checks that an owner remains.
 *
 * @param context - The request.
 * @param input - The subject, the kind, the linkage entries and the transaction.
 * @returns What was taken, or the refusal; the caller rolls its transaction back on it.
 */
export async function takeAssignments(
  context: IRequestContext,
  input: IChangeAssignments,
): Promise<IResult<ITakenAssignments, IRequestError>> {
  const resolved = await resolveAssignmentTargets(context, { ...input, unknown: "ignore" });
  if (!resolved.isOk) return resolved;
  const held = await assertConferredHeld(context, resolved.value.conferred);
  if (!held.isOk) return held;
  const { targets, ownerRoleId } = resolved.value;
  const removed: IAssignment[] = [];
  for (const target of targets) {
    const assignment = await deleteAssignment(input.transaction, {
      kind: input.kind,
      targetId: target.id,
      subject: input.subject,
    });
    if (assignment === undefined) continue;
    removed.push(assignment);
    await dropAssignment(context, {
      transaction: input.transaction,
      assignment,
      ownerRoleId,
      actor: principalActorOf(context),
    });
  }
  return ok({
    assignments: removed,
    isOwnerRemoved: removed.some(
      (assignment) => assignment.kind === "role" && assignment.targetId === ownerRoleId,
    ),
  });
}
