import type { InvitationsUpdateDocument } from "../../../generated/interfaces/InvitationsUpdateDocument.ts";

/**
 * A change of an invitation from the request document; only revoking it.
 */
export interface UpdateInvitationInput {
  /** Id of the invitation of the path. */
  readonly invitationId: string;
  /** The validated request document. */
  readonly document: InvitationsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
