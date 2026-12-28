import type { ITeamMemberRole } from "@fundusstack/platform-sdk";
import type { ITeamRoleSources } from "../interfaces/ITeamRoleSources.ts";

/**
 * Where the roles of a member come from. A role whose teams the viewer does not know counts as the member's own, so
 * that it is still listed.
 *
 * @param roles The roles of the member.
 * @param teamNames The names of the teams by id.
 * @returns The member's own roles, and the names of the teams that pass on the others.
 */
export function memberRoleSourcesOf(
  roles: readonly ITeamMemberRole[],
  teamNames: ReadonlyMap<string, string>,
): ITeamRoleSources {
  const sources = roles.map((role) => ({
    ...role,
    names: role.teamIds.flatMap((id) => teamNames.get(id) ?? []),
  }));
  const isOwn = ({ isDirect, names }: (typeof sources)[number]): boolean => isDirect || names.length === 0;
  return {
    own: new Set(sources.filter(isOwn).map(({ id }) => id)),
    inherited: new Map(
      sources.filter((role) => !isOwn(role)).map(({ id, names }): [string, readonly string[]] => [id, names]),
    ),
  };
}
