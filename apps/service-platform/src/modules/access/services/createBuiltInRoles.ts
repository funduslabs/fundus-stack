import { createUuidV7 } from "@fundusstack/core";
import { peopleOnlyPermissionIds } from "../../../shared/authorization/peopleOnlyPermissionIds.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { BuiltInRoles } from "../../../interfaces/BuiltInRoles.ts";
import type { CreateBuiltInRolesInput } from "../../../interfaces/CreateBuiltInRolesInput.ts";
import { toNewRoleUpdates } from "../mappers/toNewRoleUpdates.ts";
import { toRole } from "../../../services/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { builtInRoleDefinitions } from "./builtInRoleDefinitions.ts";

/**
 * Creates the built-in roles `owner`, `admin` and `member` of a new
 * organization inside its creating transaction (ids in this order), writes their SpiceDB
 * relationships through the outbox and emits `platform.role.created` for each.
 */
export async function createBuiltInRoles(
  context: ApplicationContext,
  input: CreateBuiltInRolesInput,
): Promise<BuiltInRoles> {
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
    if (row === undefined) throw new Error(`The built-in role ${definition.builtIn} exists already.`);
    await insertRolePermissions(input.transaction, {
      roleId: row.id,
      permissionIds: definition.permissionIds,
    });
    await enqueueRelationshipWrite(input.transaction, {
      updates: toNewRoleUpdates(
        toRole(context, { row, permissionIds: definition.permissionIds }),
        peopleOnlyPermissionIds(context),
      ),
    });
    await emitEvent(input.transaction, {
      type: "platform.role.created",
      actor: input.actor,
      data: { roleId: row.id },
    });
    ids[definition.builtIn] = row.id;
  }
  return { owner: ids["owner"] ?? "", admin: ids["admin"] ?? "", member: ids["member"] ?? "" };
}
