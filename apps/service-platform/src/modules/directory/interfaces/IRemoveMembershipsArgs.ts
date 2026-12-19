import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeleteMembershipsArgs } from "./IDeleteMembershipsArgs.ts";

/**
 * A user or service account, inside the caller's tenant transaction.
 */
export interface IRemoveMembershipsArgs extends IDeleteMembershipsArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
}
