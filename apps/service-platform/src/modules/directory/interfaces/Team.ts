import type { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * A team, as stored.
 */
export type Team = typeof directoryTeam.$inferSelect;
