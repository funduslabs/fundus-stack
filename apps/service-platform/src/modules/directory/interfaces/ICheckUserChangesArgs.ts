import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserChanges } from "./IUserChanges.ts";

/**
 * Input of `checkUserChanges`.
 */
export interface ICheckUserChangesArgs {
  /** The transaction of the change. */
  readonly transaction: ITenantTransaction;
  /** The user as stored, locked. */
  readonly user: IUser;
  /** What the change sets. */
  readonly changes: IUserChanges;
}
