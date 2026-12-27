import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import type { IRoleUpdate } from "../interfaces/IRoleUpdate.ts";
import type { IRoleChanges } from "../interfaces/IRoleChanges.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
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
  const { name, added, removed } = changes.value;
  const held = await assertConferredHeld(context, { permissionIds: [...added, ...removed], isOwner: false });
  if (!held.isOk) return held;
  const changed = changedFieldsOf(changes.value);
  if (changed.length === 0) return ok({ role: current, hasChanged: false });
  const free = await assertNameFree(transaction, name);
  if (!free.isOk) return free;
  const written = await writeRoleChanges(context, {
    transaction,
    role: current,
    changes: changes.value,
    changed,
  });
  return written.isOk ? ok({ role: written.value, hasChanged: true }) : written;
}

/**
 * The fields a change touches, as `platform.role.updated` names them.
 *
 * @param changes - What the update changes.
 * @returns `name`, `description` and `permissions`, each when it changes.
 */
function changedFieldsOf(changes: IRoleChanges): string[] {
  return [
    ...(changes.name === undefined ? [] : ["name"]),
    ...(changes.description === undefined ? [] : ["description"]),
    ...(changes.added.length + changes.removed.length === 0 ? [] : ["permissions"]),
  ];
}

/**
 * Refuses a new name another role of the tenant has (`409` `role_name_taken`).
 *
 * @param transaction - The open transaction of the tenant.
 * @param name - The new name, if the change has one.
 * @returns Nothing, or the refusal.
 */
async function assertNameFree(
  transaction: ITenantTransaction,
  name: string | undefined,
): Promise<IResult<void, IRequestError>> {
  if (name !== undefined && (await findRoleIdByName(transaction, { name }))) return err(roleNameTakenError());
  return ok(undefined);
}
