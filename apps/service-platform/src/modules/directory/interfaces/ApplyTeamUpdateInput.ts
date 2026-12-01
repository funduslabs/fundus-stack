import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { UpdateTeamInput } from "./UpdateTeamInput.ts";

/**
 * A change of a team inside its transaction.
 */
export interface ApplyTeamUpdateInput extends UpdateTeamInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
}
