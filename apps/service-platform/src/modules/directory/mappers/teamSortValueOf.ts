import type { Team } from "../interfaces/Team.ts";
import type { TeamSortField } from "../interfaces/TeamSortField.ts";

/**
 * The cursor value of a team for a sort field.
 */
export function teamSortValueOf(team: Team, field: string): string {
  const values: Readonly<Record<TeamSortField, string>> = {
    name: team.name,
    createdAt: team.createdAt.toISOString(),
    id: team.id,
  };
  return values[field as TeamSortField];
}
