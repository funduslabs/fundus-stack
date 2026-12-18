import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { Team } from "./Team.ts";
import type { TeamsUpdateDocument } from "./TeamsUpdateDocument.ts";

/**
 * Input of `checkTeamUpdate`.
 */
export interface CheckTeamUpdateInput {
  /** The transaction of the change. */
  readonly transaction: TenantTransaction;
  /** The team as stored, locked. */
  readonly team: Team;
  /** The validated request document. */
  readonly document: TeamsUpdateDocument;
}
