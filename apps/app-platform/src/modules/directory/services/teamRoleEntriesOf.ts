import type { IRole } from "@fundusstack/platform-sdk";
import { HOST_NAVIGATION } from "../../../constants/HOST_NAVIGATION.ts";
import type { ITeamEntry } from "../interfaces/ITeamEntry.ts";
import type { ITeamRoleSources } from "../interfaces/ITeamRoleSources.ts";

/**
 * The roles a team has as entries of a panel; one it only inherits says from which teams.
 *
 * @param roles The roles of the organisation, in the order to list them.
 * @param sources Where the roles of the team come from.
 * @param getHint Puts the names of the teams above into words.
 * @returns The entries.
 */
export function teamRoleEntriesOf(
  roles: readonly IRole[],
  { own, inherited }: ITeamRoleSources,
  getHint: (teams: string) => string,
): readonly ITeamEntry[] {
  const icon = HOST_NAVIGATION.find((entry) => entry.id === "roles")?.icon ?? "";
  return roles.flatMap(({ id, name }) => {
    const teamNames = inherited.get(id);
    if (!own.has(id) && teamNames === undefined) return [];
    const entry = { id, to: `/organization/roles/${encodeURIComponent(id)}`, icon, name: name ?? id };
    return own.has(id) || teamNames === undefined
      ? [entry]
      : [{ ...entry, hint: getHint(teamNames.join(", ")) }];
  });
}
