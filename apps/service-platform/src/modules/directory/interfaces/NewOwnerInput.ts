import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The owner a service account document names, checked in the transaction.
 */
export interface NewOwnerInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** `relationships.owner.data` as sent. */
  readonly owner: { readonly type: string; readonly id: string } | null | undefined;
}
