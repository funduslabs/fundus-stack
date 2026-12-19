import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamSortField } from "../interfaces/ITeamSortField.ts";

/**
 * The cursor value of a team for a sort field.
 *
 * @param team - The last team of a page.
 * @param field - The sort field the cursor continues.
 * @returns The value of that field as text; the id for an unknown field.
 */
export function teamSortValueOf(team: ITeam, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: team.name,
    createdAt: team.createdAt.toISOString(),
    id: team.id,
  } satisfies Record<ITeamSortField, string>;
  return values[field] ?? team.id;
}
