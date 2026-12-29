import type { InferSelectModel } from "drizzle-orm";
import type { directoryTeam } from "../tables/directoryTeam.ts";
import type { ITeamCounts } from "./ITeamCounts.ts";

/**
 * A team, as stored.
 */
export interface ITeam extends InferSelectModel<typeof directoryTeam> {
  /** What it holds, in numbers; only in the list of teams. */
  readonly counts?: ITeamCounts;
}
