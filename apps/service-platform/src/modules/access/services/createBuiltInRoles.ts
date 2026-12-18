import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { BuiltInRoles } from "../../../interfaces/BuiltInRoles.ts";
import type { CreateBuiltInRolesInput } from "../../../interfaces/CreateBuiltInRolesInput.ts";
import { toNewRoleUpdates } from "./toNewRoleUpdates.ts";
import { toRole } from "../../../services/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { builtInRoleDefinitions } from "./builtInRoleDefinitions.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Creates the built-in roles `owner`, `admin` and `member` of a new
 * organization inside its creating transaction (ids in this order), writes their SpiceDB
 * relationships through the outbox and emits `platform.role.created` for each.
 *
 * @param context - The application.
 * @param input - The transaction of the new tenant and the actor.
 * @returns The ids of the roles, or `500` `internal` when one exists already; the caller rolls its transaction back on it.
 */
export async function createBuiltInRoles(
  context: ApplicationContext,
  input: CreateBuiltInRolesInput,
): Promise<IResult<BuiltInRoles, RequestError>> {
  const ids: Record<string, string> = {};
  const createdAt = Date.now();
  for (const [index, definition] of builtInRoleDefinitions.entries()) {
    const row = await insertRole(input.transaction, {
      // One millisecond apart, so the ids keep the definitions' order among rows created at the same time.
      id: createUuidV7(createdAt + index),
      name: definition.name,
      description: definition.description,
      builtIn: definition.builtIn,
    });
    if (row === undefined) {
      return err({
        code: "internal",
        detail: "The request could not be completed.",
        cause: new Error(`The built-in role ${definition.builtIn} exists already.`),
      });
    }
    await insertRolePermissions(input.transaction, {
      roleId: row.id,
      permissionIds: definition.permissionIds,
    });
    await enqueueRelationshipWrite(input.transaction, {
      updates: toNewRoleUpdates(
        toRole({ row, permissionIds: definition.permissionIds }),
        peopleOnlyPermissionIds(useProductRegistry()),
      ),
    });
    await emitEvent(input.transaction, {
      type: "platform.role.created",
      actor: input.actor,
      data: { roleId: row.id },
    });
    ids[definition.builtIn] = row.id;
  }
  return ok({ owner: ids["owner"] ?? "", admin: ids["admin"] ?? "", member: ids["member"] ?? "" });
}
