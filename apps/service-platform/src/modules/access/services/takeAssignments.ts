import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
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
 */
export async function takeAssignments(
  context: RequestContext,
  input: ChangeAssignmentsInput,
): Promise<TakenAssignments> {
  const resolved = await resolveAssignmentTargets(context, { ...input, unknown: "ignore" });
  await assertConferredHeld(context, resolved.conferred);
  const removed: Assignment[] = [];
  for (const target of resolved.targets) {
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
      ownerRoleId: resolved.ownerRoleId,
      actor: principalActorOf(context),
    });
  }
  return {
    assignments: removed,
    ownerRemoved: removed.some(
      (assignment) => assignment.kind === "role" && assignment.targetId === resolved.ownerRoleId,
    ),
  };
}
