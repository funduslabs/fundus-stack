import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ChangeAssignmentsInput } from "../../../interfaces/ChangeAssignmentsInput.ts";
import type { TakenAssignments } from "../../../interfaces/TakenAssignments.ts";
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
  context: RequestContext,
  input: ChangeAssignmentsInput,
): Promise<IResult<TakenAssignments, IRequestError>> {
  const resolved = await resolveAssignmentTargets(context, { ...input, unknown: "ignore" });
  if (!resolved.isOk) return resolved;
  const held = await assertConferredHeld(context, resolved.value.conferred);
  if (!held.isOk) return held;
  const { targets, ownerRoleId } = resolved.value;
  const removed: Assignment[] = [];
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
    ownerRemoved: removed.some(
      (assignment) => assignment.kind === "role" && assignment.targetId === ownerRoleId,
    ),
  });
}
