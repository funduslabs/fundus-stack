import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * The owner invitation of a new tenant to mail.
 */
export interface OwnerInvitationMailInput {
  /** The new tenant. */
  readonly tenant: Tenant;
  /** The token of the invitation link. */
  readonly invitationToken: string;
  /** The invited owner. */
  readonly ownerEmail: string;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
}
