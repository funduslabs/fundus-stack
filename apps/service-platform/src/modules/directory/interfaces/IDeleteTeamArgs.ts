import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
/**
 * A team to delete.
 */
export interface IDeleteTeamArgs {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
