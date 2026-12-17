import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
/**
 * A team to delete.
 */
export interface DeleteTeamInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
