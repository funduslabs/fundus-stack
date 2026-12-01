import type { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * A direct member of a team, as stored.
 */
export type TeamMember = typeof directoryTeamMember.$inferSelect;
