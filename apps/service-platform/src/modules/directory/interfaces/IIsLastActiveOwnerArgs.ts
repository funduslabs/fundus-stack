import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * A user and the open transaction of its tenant.
 */
export interface IIsLastActiveOwnerArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
  /** The user as stored. */
  readonly user: IUser;
}
