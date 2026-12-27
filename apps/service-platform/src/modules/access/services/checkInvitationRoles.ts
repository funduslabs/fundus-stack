import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICheckInvitationRolesArgs } from "../../../interfaces/ICheckInvitationRolesArgs.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { resolveAssignmentTargets } from "./resolveAssignmentTargets.ts";

/**
 * Checks the roles of a new invitation like a role assignment: the caller
 * needs `platform.manage_access` and every permission the roles confer
 * (`403` `permission_not_held`), each role must exist (`422`) and
 * `meta.shouldIncludeSubteams` is refused (`422`).
 *
 * @param context - The request.
 * @param input - The role linkage entries and the transaction.
 * @returns The role ids, or the refusal.
 */
export async function checkInvitationRoles(
  context: IRequestContext,
  input: ICheckInvitationRolesArgs,
): Promise<IResult<string[], IRequestError>> {
  if (input.entries.length === 0) return ok([]);
  const managesAccess = await hasTenantPermission(context, { permission: "platform.manage_access" });
  if (!managesAccess.isOk) return managesAccess;
  if (!managesAccess.value) {
    return err(permissionNotHeldError("Inviting with roles needs platform.manage_access."));
  }
  const resolved = await resolveAssignmentTargets(context, {
    transaction: input.transaction,
    subject: { type: "user", id: "" },
    kind: "role",
    entries: input.entries,
    pointer: "/data/relationships/roles/data",
    unknown: "refuse",
  });
  if (!resolved.isOk) return resolved;
  const held = await assertConferredHeld(context, resolved.value.conferred);
  if (!held.isOk) return held;
  return ok([...new Set(resolved.value.targets.map((target) => target.id))]);
}
