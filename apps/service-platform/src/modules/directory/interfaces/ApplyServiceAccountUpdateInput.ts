import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { UpdateServiceAccountInput } from "./UpdateServiceAccountInput.ts";

/**
 * A change of a service account inside its transaction.
 */
export interface ApplyServiceAccountUpdateInput extends UpdateServiceAccountInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
}
