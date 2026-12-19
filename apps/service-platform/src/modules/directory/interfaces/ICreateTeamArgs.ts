import type { ITeamsCreateDocument } from "./ITeamsCreateDocument.ts";

/**
 * A team to create from the request document.
 */
export interface ICreateTeamArgs {
  /** The validated request document. */
  readonly document: ITeamsCreateDocument;
}
