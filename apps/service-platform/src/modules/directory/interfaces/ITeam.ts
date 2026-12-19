import type { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * A team, as stored.
 */
export type ITeam = typeof directoryTeam.$inferSelect;
