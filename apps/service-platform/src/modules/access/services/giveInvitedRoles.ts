import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGiveInvitedRolesArgs } from "../../../interfaces/IGiveInvitedRolesArgs.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { storeAssignment } from "./storeAssignment.ts";

/**
 * Gives the new user of an accepted invitation the invitation's roles that
 * still exist, inside the accepting transaction; each emits `platform.role.assigned`
 * with the user as actor.
 *
 * @param context - The request.
 * @param input - The role ids, the new user and the transaction.
 * @returns Nothing, or why the tenant's `owner` role could not be read; the caller rolls its transaction back on it.
 */
export async function giveInvitedRoles(
  context: IRequestContext,
  input: IGiveInvitedRolesArgs,
): Promise<IResult<void, IRequestError>> {
  const roles = await findRoleRows(input.transaction, { roleIds: input.roleIds });
  if (roles.length === 0) return ok(undefined);
  const ownerRoleId = await ownerRoleIdOf(context, input);
  if (!ownerRoleId.isOk) return ownerRoleId;
  for (const role of roles) {
    await storeAssignment(context, {
      transaction: input.transaction,
      kind: "role",
      target: { id: role.id, shouldIncludeSubteams: false },
      subject: { type: "user", id: input.userId },
      ownerRoleId: ownerRoleId.value,
      actor: { type: "user", id: input.userId },
    });
  }
  return ok(undefined);
}
