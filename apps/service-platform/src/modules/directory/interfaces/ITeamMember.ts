import type { InferSelectModel } from "drizzle-orm";
import type { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * A direct member of a team, as stored.
 */
export interface ITeamMember extends InferSelectModel<typeof directoryTeamMember> {}
