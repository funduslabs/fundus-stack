import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * A tenant that was just created, with the token of its owner invitation.
 */
export interface TenantWithOwner {
  /** The tenant as stored. */
  readonly tenant: Tenant;
  /** The token of the link that accepts the invitation; mailed after the commit. */
  readonly invitationToken: string;
}
