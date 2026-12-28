import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITeamsUpdateDocument } from "./ITeamsUpdateDocument.ts";

/**
 * A change of a team from the request document.
 */
export interface IUpdateTeamArgs {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated request document. */
  readonly document: ITeamsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
