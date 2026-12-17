import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * An address to invite as a new owner, inside a transaction of the tenant.
 */
export interface OwnerInvitationInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The address, lower case. */
  readonly email: string;
  /** The steps of directory, passed in by the route or command. */
  readonly directory: DirectoryOperations;
}
