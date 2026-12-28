import type { IPermission } from "@fundusstack/platform-sdk";

/**
 * The permissions with the given ids, in the catalogue's order. One that the
 * catalogue does not have, or not yet, follows with its id alone.
 *
 * @param permissionIds The ids.
 * @param catalogue Every permission of the organisation, once read.
 * @returns The permissions.
 */
export function heldPermissionsOf(
  permissionIds: readonly string[],
  catalogue: readonly IPermission[] = [],
): readonly IPermission[] {
  const held = new Set(permissionIds);
  const known = new Set(catalogue.map((permission) => permission.id));
  return [
    ...catalogue.filter((permission) => held.has(permission.id)),
    ...permissionIds.filter((id) => !known.has(id)).map((id) => ({ id })),
  ];
}
