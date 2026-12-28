import type { ITeam } from "@fundusstack/platform-sdk";

/**
 * The teams above a team, from the top-level team down.
 *
 * @param team The team.
 * @param teams The teams by id; an ancestor that is missing ends the way up.
 * @returns The teams; empty for a top-level team.
 */
export function teamAncestryOf(team: ITeam, teams: ReadonlyMap<string, ITeam>): readonly ITeam[] {
  const ancestry: ITeam[] = [];
  const visited = new Set([team.id]);
  let ancestor = teams.get(team.parentId ?? "");
  while (ancestor !== undefined && !visited.has(ancestor.id)) {
    visited.add(ancestor.id);
    ancestry.unshift(ancestor);
    ancestor = teams.get(ancestor.parentId ?? "");
  }
  return ancestry;
}
