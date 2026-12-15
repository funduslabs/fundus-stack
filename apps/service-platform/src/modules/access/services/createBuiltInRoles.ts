import { createUuidV7 } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { BuiltInRoles } from "../interfaces/BuiltInRoles.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { toNewRoleUpdates } from "../mappers/toNewRoleUpdates.ts";
import { toRole } from "../mappers/toRole.ts";
import { insertRole } from "../repositories/insertRole.ts";
import { insertRolePermissions } from "../repositories/insertRolePermissions.ts";
import { builtInRoleDefinitions } from "./builtInRoleDefinitions.ts";

/**
 * Creates the built-in roles `owner`, `admin` and `member` of a new
 * organization inside its creating transaction (ids in this order), writes their SpiceDB
 * relationships through the outbox and emits `platform.role.created` for each.
 */
export async function createBuiltInRoles(
  context: RequestContext,
  input: TransactionInput,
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
      updates: toNewRoleUpdates(toRole(context, { row, permissionIds: definition.permissionIds })),
    });
    await emitEvent(input.transaction, {
      type: "platform.role.created",
      actor: principalActorOf(context),
      data: { roleId: row.id },
    });
    ids[definition.builtIn] = row.id;
  }
  return { owner: ids["owner"] ?? "", admin: ids["admin"] ?? "", member: ids["member"] ?? "" };
}
