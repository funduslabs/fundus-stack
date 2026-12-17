import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { ChangeAssignmentsInput } from "../../../interfaces/ChangeAssignmentsInput.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { resolveAssignmentTargets } from "./resolveAssignmentTargets.ts";
import { storeAssignment } from "./storeAssignment.ts";

/**
 * Gives roles or permissions to a subject, additively, inside the caller's
 * transaction: unknown ones are `422`, the caller must hold everything
 * they confer (`403` `permission_not_held`), and each new assignment emits
 * `platform.role.assigned` or `platform.permission.assigned`. Giving one again with other
 * `meta` updates it.
 */
export async function giveAssignments(context: RequestContext, input: ChangeAssignmentsInput): Promise<void> {
  const resolved = await resolveAssignmentTargets(context, { ...input, unknown: "refuse" });
  await assertConferredHeld(context, resolved.conferred);
  for (const target of resolved.targets) {
    await storeAssignment(context, {
      transaction: input.transaction,
      kind: input.kind,
      target,
      subject: input.subject,
      ownerRoleId: resolved.ownerRoleId,
      actor: principalActorOf(context),
    });
  }
}
