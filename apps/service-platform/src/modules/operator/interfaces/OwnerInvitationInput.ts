import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * An address to invite as a new owner, inside a transaction of the tenant.
 */
export interface OwnerInvitationInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The address, lower case. */
  readonly email: string;
}
