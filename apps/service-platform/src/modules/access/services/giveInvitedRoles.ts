import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { InvitedRolesInput } from "../../../interfaces/InvitedRolesInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { storeAssignment } from "./storeAssignment.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Gives the new user of an accepted invitation the invitation's roles that
 * still exist, inside the accepting transaction; each emits `platform.role.assigned`
 * with the user as actor.
 */
export async function giveInvitedRoles(context: RequestContext, input: InvitedRolesInput): Promise<void> {
  const roles = await findRoleRows(input.transaction, { roleIds: input.roleIds });
  if (roles.length === 0) return;
  const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, input));
  for (const role of roles) {
    await storeAssignment(context, {
      transaction: input.transaction,
      kind: "role",
      target: { id: role.id, includeSubteams: false },
      subject: { type: "user", id: input.userId },
      ownerRoleId,
      actor: { type: "user", id: input.userId },
    });
  }
}
