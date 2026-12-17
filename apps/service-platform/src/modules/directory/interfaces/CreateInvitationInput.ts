import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { InvitationsCreateDocument } from "./InvitationsCreateDocument.ts";

/**
 * An invitation to create from the request document.
 */
export interface CreateInvitationInput {
  /** The validated request document. */
  readonly document: InvitationsCreateDocument;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
