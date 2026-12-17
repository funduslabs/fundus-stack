/**
 * The page of a team.
 *
 * @param teamId The team's id.
 * @returns `/organization/teams/{id}`.
 */
export function teamPathOf(teamId: string): string {
  return `/organization/teams/${encodeURIComponent(teamId)}`;
}
