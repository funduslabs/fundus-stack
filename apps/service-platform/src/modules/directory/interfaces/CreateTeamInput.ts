import type { TeamsCreateDocument } from "./TeamsCreateDocument.ts";

/**
 * A team to create from the request document.
 */
export interface CreateTeamInput {
  /** The validated request document. */
  readonly document: TeamsCreateDocument;
}
