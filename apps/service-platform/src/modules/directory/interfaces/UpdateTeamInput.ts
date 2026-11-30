import type { TeamsUpdateDocument } from "../../../generated/interfaces/TeamsUpdateDocument.ts";

/**
 * A change of a team from the request document.
 */
export interface UpdateTeamInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** The validated request document. */
  readonly document: TeamsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
