import { toHttpError } from "@fundusstack/server";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { InvitationRolesInput } from "../../../interfaces/InvitationRolesInput.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { resolveAssignmentTargets } from "./resolveAssignmentTargets.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Checks the roles of a new invitation like a role assignment: the caller
 * needs `platform.manage_access` and every permission the roles confer
 * (`403` `permission_not_held`), each role must exist (`422`) and
 * `meta.includeSubteams` is refused (`422`). Returns the role ids.
 */
export async function checkInvitationRoles(
  context: RequestContext,
  input: InvitationRolesInput,
): Promise<string[]> {
  if (input.entries.length === 0) return [];
  if (!orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_access" }))) {
    throw toHttpError(permissionNotHeldError("Inviting with roles needs platform.manage_access."));
  }
  const resolved = await resolveAssignmentTargets(context, {
    transaction: input.transaction,
    subject: { type: "user", id: "" },
    kind: "role",
    entries: input.entries,
    pointer: "/data/relationships/roles/data",
    unknown: "refuse",
  });
  await assertConferredHeld(context, resolved.conferred);
  return [...new Set(resolved.targets.map((target) => target.id))];
}
