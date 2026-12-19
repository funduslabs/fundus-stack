import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The open invitation of an address that gives a role, in an open
 * transaction of its tenant.
 */
export interface IReissueOpenInvitationArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The invited address, lower case. */
  readonly email: string;
  /** Id of the role the invitation gives, e.g. the tenant's owner role. */
  readonly roleId: string;
}
