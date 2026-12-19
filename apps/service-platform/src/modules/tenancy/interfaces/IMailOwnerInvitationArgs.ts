import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * The owner invitation of a new tenant to mail.
 */
export interface IMailOwnerInvitationArgs {
  /** The new tenant. */
  readonly tenant: ITenant;
  /** The token of the invitation link. */
  readonly invitationToken: string;
  /** The invited owner. */
  readonly ownerEmail: string;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
}
