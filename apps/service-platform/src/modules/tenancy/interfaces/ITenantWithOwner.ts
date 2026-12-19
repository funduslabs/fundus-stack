import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * A tenant that was just created, with the token of its owner invitation.
 */
export interface ITenantWithOwner {
  /** The tenant as stored. */
  readonly tenant: ITenant;
  /** The token of the link that accepts the invitation; mailed after the commit. */
  readonly invitationToken: string;
}
