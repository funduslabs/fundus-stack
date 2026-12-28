import type { IRole, ITeamMemberAccess } from "@fundusstack/platform-sdk";

/**
 * The permissions a member of a team is given, by its roles or without one.
 *
 * @param access The roles and permissions of the member.
 * @param roles The roles of the organisation with their permissions.
 * @returns The ids of the permissions, each once.
 */
export function memberPermissionsOf(access: ITeamMemberAccess, roles: readonly IRole[]): readonly string[] {
  const roleIds = new Set(access.roles.map(({ id }) => id));
  const held = roles.filter((role) => roleIds.has(role.id));
  return [...new Set([...access.permissionIds, ...held.flatMap((role) => role.permissionIds ?? [])])];
}
