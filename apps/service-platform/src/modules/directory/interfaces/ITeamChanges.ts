import type { ITeam } from "./ITeam.ts";

/**
 * The columns a team change sets; only those that differ.
 */
export type ITeamChanges = Partial<
  Pick<ITeam, "name" | "description" | "externalId" | "managedBy" | "parentId">
>;
