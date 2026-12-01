import type { InvitationsCreateDocument } from "./InvitationsCreateDocument.ts";

/**
 * An invitation to create from the request document.
 */
export interface CreateInvitationInput {
  /** The validated request document. */
  readonly document: InvitationsCreateDocument;
}
