import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EndAuthorizationsInput } from "./EndAuthorizationsInput.ts";

/**
 * Authorizations to end inside an open transaction.
 */
export interface EndAuthorizationsInTransactionInput extends EndAuthorizationsInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
}
