import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "./ITeam.ts";
import type { ITeamsUpdateDocument } from "./ITeamsUpdateDocument.ts";

/**
 * Input of `checkTeamUpdate`.
 */
export interface ICheckTeamUpdateArgs {
  /** The transaction of the change. */
  readonly transaction: ITenantTransaction;
  /** The team as stored, locked. */
  readonly team: ITeam;
  /** The validated request document. */
  readonly document: ITeamsUpdateDocument;
  /** The writes of access that the change runs in its transaction. */
  readonly access: IAccessOperations;
}
