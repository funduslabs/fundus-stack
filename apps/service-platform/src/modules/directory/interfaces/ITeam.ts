import type { InferSelectModel } from "drizzle-orm";
import type { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * A team, as stored.
 */
export interface ITeam extends InferSelectModel<typeof directoryTeam> {}
