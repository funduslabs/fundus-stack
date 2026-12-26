import type { ISchemaPermission } from "../interfaces/ISchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/**
 * The `tenant` permission of a catalogue permission, gated by the product being enabled for product permissions,
 * and for a people-only one by the holder being a user.
 *
 * @param permission - The catalogue permission; its id, namespace and people-only flag decide the expression.
 * @returns The schema line that declares the `tenant` permission.
 */
export function tenantPermissionOf(permission: ISchemaPermission): string {
  const name = spiceDbPermissionNameOf(permission.id);
  const held = `(owner + assigned_${name} + role->grants_${name}) & member`;
  if (permission.namespace === "platform") return `  permission ${name} = ${held}`;
  const reached = permission.isPeopleOnly === true ? "person" : "principal";
  return `  permission ${name} = ${held} & enabled_${spiceDbPermissionNameOf(permission.namespace)}->${reached}`;
}
