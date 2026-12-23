import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * An address to invite as a new owner, inside a transaction of the tenant.
 */
export interface IInviteOwnerArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The address, lower case. */
  readonly email: string;
  /** The tenant, whose name and host the invitation mail names. */
  readonly tenant: ITenant;
  /** The mails of the change, opened before its transaction; the owner invitation is queued in it. */
  readonly mails: IMailBatch;
  /** The steps of directory, passed in by the route or command. */
  readonly directory: IDirectoryOperations;
}
