import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * An address to invite as a new owner, inside a transaction of the tenant.
 */
export interface IInviteOwnerArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The address, lower case. */
  readonly email: string;
  /** The steps of directory, passed in by the route or command. */
  readonly directory: IDirectoryOperations;
}
