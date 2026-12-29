import type { IPermission, IRole } from "@fundusstack/platform-sdk";

/**
 * Whether a role confers every permission of the organisation: the built-in
 * `owner` always, another role while it contains the whole catalogue.
 *
 * @param role The role with its permissions.
 * @param catalogue Every permission of the organisation, once read.
 * @returns Whether it confers all of them.
 */
export function holdsEveryPermission(role: IRole, catalogue: readonly IPermission[] | undefined): boolean {
  if (role.builtIn === "owner") return true;
  if (catalogue === undefined || catalogue.length === 0) return false;
  const held = new Set(role.permissionIds);
  return catalogue.every((permission) => held.has(permission.id));
}
