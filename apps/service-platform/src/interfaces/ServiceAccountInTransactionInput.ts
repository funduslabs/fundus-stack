import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountIdInput } from "./ServiceAccountIdInput.ts";

/**
 * A service account to load inside an open transaction of its tenant.
 */
export interface ServiceAccountInTransactionInput extends ServiceAccountIdInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
}
