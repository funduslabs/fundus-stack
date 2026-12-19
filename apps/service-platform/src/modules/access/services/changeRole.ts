import { err, type IResult, ok } from "@fundusstack/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import type { IRoleUpdate } from "../interfaces/IRoleUpdate.ts";
import type { IChangeRoleArgs } from "../interfaces/IChangeRoleArgs.ts";
import { findRoleIdByName } from "../repositories/findRoleIdByName.ts";
import { assertConferredHeld } from "./assertConferredHeld.ts";
import { assertRoleChangeAllowed } from "./assertRoleChangeAllowed.ts";
import { lockManageableRole } from "./lockManageableRole.ts";
import { roleChangesOf } from "./roleChangesOf.ts";
import { roleNameTakenError } from "./roleNameTakenError.ts";
import { writeRoleChanges } from "./writeRoleChanges.ts";

/**
 * The work of `updateRole` in the transaction of the tenant: checks the
 * change and stores it (`writeRoleChanges`), or nothing when nothing changes.
 *
 * @param context - The request.
 * @param input - The change and the transaction.
 * @returns The role and whether it changed, or the refusal.
 */
export async function changeRole(
  context: IRequestContext,
  input: IChangeRoleArgs,
): Promise<IResult<IRoleUpdate, IRequestError>> {
  const { transaction, update } = input;
  const role = await lockManageableRole(context, { transaction, roleId: update.roleId });
  if (!role.isOk) return role;
  if (role.value === undefined) return err(notFoundError("The role"));
  const current = role.value;
  const fresh = checkIfMatch({
    ifMatch: update.ifMatch,
    currentEtag: computeEtag(toRoleResource(context, current)),
  });
  if (!fresh.isOk) return fresh;
  const changes = await roleChangesOf(context, { transaction, role: current, document: update.document });
  if (!changes.isOk) return changes;
  const allowed = assertRoleChangeAllowed(current, update.document, changes.value);
  if (!allowed.isOk) return allowed;
  const { name, description, added, removed } = changes.value;
  const held = await assertConferredHeld(context, { permissionIds: [...added, ...removed], isOwner: false });
  if (!held.isOk) return held;
  const changed = [
    ...(name === undefined ? [] : ["name"]),
    ...(description === undefined ? [] : ["description"]),
    ...(added.length + removed.length === 0 ? [] : ["permissions"]),
  ];
  if (changed.length === 0) return ok({ role: current, hasChanged: false });
  if (name !== undefined && (await findRoleIdByName(transaction, { name }))) return err(roleNameTakenError());
  const written = await writeRoleChanges(context, {
    transaction,
    role: current,
    changes: changes.value,
    changed,
  });
  return written.isOk ? ok({ role: written.value, hasChanged: true }) : written;
}
