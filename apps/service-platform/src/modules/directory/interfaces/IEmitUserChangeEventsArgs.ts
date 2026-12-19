import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserChanges } from "./IUserChanges.ts";

/**
 * A stored change of a user whose events to emit.
 */
export interface IEmitUserChangeEventsArgs {
  /** The transaction of the change. */
  readonly transaction: ITenantTransaction;
  /** The user after the change. */
  readonly user: IUser;
  /** What changed. */
  readonly changes: IUserChanges;
}
