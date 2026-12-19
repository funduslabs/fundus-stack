import type { IInvitationsUpdateDocument } from "./IInvitationsUpdateDocument.ts";

/**
 * A change of an invitation from the request document; only revoking it.
 */
export interface IRevokeInvitationArgs {
  /** Id of the invitation of the path. */
  readonly invitationId: string;
  /** The validated request document. */
  readonly document: IInvitationsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
