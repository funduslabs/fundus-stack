import type { Team } from "./Team.ts";

/**
 * The columns a team change sets; only those that differ.
 */
export type TeamChanges = Partial<
  Pick<Team, "name" | "description" | "externalId" | "managedBy" | "parentId">
>;
