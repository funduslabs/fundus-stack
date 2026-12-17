import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MemberReferenceInput } from "./MemberReferenceInput.ts";

/**
 * A user or service account, inside the caller's tenant transaction.
 */
export interface MemberInTransactionInput extends MemberReferenceInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
}
