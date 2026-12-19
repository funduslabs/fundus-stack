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
}
