import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateRoleArgs } from "./IUpdateRoleArgs.ts";

/**
 * A change of a role inside the transaction of its tenant.
 */
export interface IChangeRoleArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The change from the request document. */
  readonly update: IUpdateRoleArgs;
}
