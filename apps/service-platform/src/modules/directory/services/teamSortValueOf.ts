import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamSortField } from "../interfaces/ITeamSortField.ts";

/**
 * The cursor value of a team for a sort field.
 */
export function teamSortValueOf(team: ITeam, field: string): string {
  const values: Readonly<Record<ITeamSortField, string>> = {
    name: team.name,
    createdAt: team.createdAt.toISOString(),
    id: team.id,
  };
  return values[field as ITeamSortField];
}
