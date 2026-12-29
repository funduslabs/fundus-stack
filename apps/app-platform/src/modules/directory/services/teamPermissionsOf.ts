import type { IRole } from "@fundusstack/platform-sdk";
import type { ILinkage } from "../../../interfaces/ILinkage.ts";
import type { ITeamGrants } from "../interfaces/ITeamGrants.ts";

/**
 * The permissions a team confers on its members: its own roles and
 * permissions, and those given to the teams above it including the subteams.
 *
 * @param line What is given to every team from the top-level team down to the team itself.
 * @param roles The roles of the organisation with their permissions.
 * @returns The ids of the permissions, each once.
 */
export function teamPermissionsOf(line: readonly ITeamGrants[], roles: readonly IRole[]): readonly string[] {
  const own = line.length - 1;
  const reachingOf = (kind: keyof ITeamGrants): readonly string[] =>
    line
      .flatMap((grants, index) => grants[kind].filter((entry) => index === own || isForSubteams(entry)))
      .map(({ id }) => id);
  const roleIds = new Set(reachingOf("roles"));
  const held = roles.filter((role) => roleIds.has(role.id));
  return [...new Set([...reachingOf("permissions"), ...held.flatMap((role) => role.permissionIds ?? [])])];
}

/** Whether a role or permission of a team reaches its subteams. */
function isForSubteams({ meta }: ILinkage): boolean {
  return meta?.shouldIncludeSubteams === true;
}
