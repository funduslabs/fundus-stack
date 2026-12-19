import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
/**
 * A service account to delete.
 */
export interface IDeleteServiceAccountArgs {
  /** Id of the service account of the path. */
  readonly serviceAccountId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
