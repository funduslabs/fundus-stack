import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeleteRoleArgs } from "./IDeleteRoleArgs.ts";

/**
 * A role to delete inside the transaction of its tenant.
 */
export interface IRemoveRoleArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The role and `If-Match` of the request. */
  readonly deletion: IDeleteRoleArgs;
}
