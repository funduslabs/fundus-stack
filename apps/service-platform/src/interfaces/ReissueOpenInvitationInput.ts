import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * The open invitation of an address that gives a role, in an open
 * transaction of its tenant.
 */
export interface ReissueOpenInvitationInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The invited address, lower case. */
  readonly email: string;
  /** Id of the role the invitation gives, e.g. the tenant's owner role. */
  readonly roleId: string;
}
