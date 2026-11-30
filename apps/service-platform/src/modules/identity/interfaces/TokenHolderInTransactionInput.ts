import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { TokenHolder } from "./TokenHolder.ts";

/**
 * A user or service account, inside the caller's tenant transaction.
 */
export interface TokenHolderInTransactionInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The user or service account. */
  readonly holder: TokenHolder;
}
