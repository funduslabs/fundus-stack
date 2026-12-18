import type { z } from "zod";
import type { AcceptInvitationInput } from "./AcceptInvitationInput.ts";
import type { invitationAcceptancesCreateDocumentSchema } from "../schemas/invitationAcceptancesCreateDocumentSchema.ts";

/**
 * What `createInvitationAcceptanceHandler` reads from the request.
 */
export interface CreateInvitationAcceptanceRequest {
  /** The validated request body. */
  readonly body: z.output<typeof invitationAcceptancesCreateDocumentSchema>;
  /** Accepts the token; directory's `acceptInvitationToken`, passed in by the route. */
  readonly acceptInvitationToken: AcceptInvitationInput["acceptInvitationToken"];
}
