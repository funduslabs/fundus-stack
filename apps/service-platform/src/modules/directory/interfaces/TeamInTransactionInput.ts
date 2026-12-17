import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamIdInput } from "./TeamIdInput.ts";

/**
 * A team to load inside an open transaction of its tenant.
 */
export interface TeamInTransactionInput extends TeamIdInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
}
