import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IChangeAssignments } from "../../../interfaces/IChangeAssignments.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { resolveAssignmentTargets } from "./resolveAssignmentTargets.ts";
import { storeAssignment } from "./storeAssignment.ts";

/**
 * Gives roles or permissions to a subject, additively, inside the caller's
 * transaction: unknown ones are `422`, the caller must hold everything
 * they confer (`403` `permission_not_held`), and each new assignment emits
 * `platform.role.assigned` or `platform.permission.assigned`. Giving one again with other
 * `meta` updates it.
 *
 * @param context - The request.
 * @param input - The subject, the kind, the linkage entries and the transaction.
 * @returns Nothing, or the refusal; the caller rolls its transaction back on it.
 */
export async function giveAssignments(
  context: IRequestContext,
  input: IChangeAssignments,
): Promise<IResult<void, IRequestError>> {
  const resolved = await resolveAssignmentTargets(context, { ...input, unknown: "refuse" });
  if (!resolved.isOk) return resolved;
  const held = await assertConferredHeld(context, resolved.value.conferred);
  if (!held.isOk) return held;
  for (const target of resolved.value.targets) {
    await storeAssignment(context, {
      transaction: input.transaction,
      kind: input.kind,
      target,
      subject: input.subject,
      ownerRoleId: resolved.value.ownerRoleId,
      actor: principalActorOf(context),
    });
  }
  return ok(undefined);
}
