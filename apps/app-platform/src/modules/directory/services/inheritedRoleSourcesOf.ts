import type { ITeamRoleGrant } from "../interfaces/ITeamRoleGrant.ts";

/**
 * Which roles reach the subteams, and from which teams: only those given including the subteams do.
 *
 * @param grants The roles of every team above, from the top-level team down.
 * @returns The names of the teams by the id of the role.
 */
export function inheritedRoleSourcesOf(
  grants: readonly ITeamRoleGrant[],
): ReadonlyMap<string, readonly string[]> {
  const sources = new Map<string, readonly string[]>();
  for (const { teamName, linkage } of grants) {
    const reaching = linkage.filter(({ meta }) => meta?.shouldIncludeSubteams === true);
    for (const { id } of reaching) sources.set(id, [...(sources.get(id) ?? []), teamName]);
  }
  return sources;
}
