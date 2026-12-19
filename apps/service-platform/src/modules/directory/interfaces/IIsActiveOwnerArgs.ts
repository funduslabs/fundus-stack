import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The owner a service account document names, checked in the transaction.
 */
export interface IIsActiveOwnerArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** `relationships.owner.data` as sent. */
  readonly owner: { readonly type: string; readonly id: string } | null | undefined;
}
