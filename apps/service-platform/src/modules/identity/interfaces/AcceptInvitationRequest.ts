import type { z } from "zod";
import type { invitationAcceptancesCreateDocumentSchema } from "../schemas/invitationAcceptancesCreateDocumentSchema.ts";

/**
 * What `acceptInvitationHandler` reads from the request.
 */
export interface AcceptInvitationRequest {
  /** The validated request body. */
  readonly body: z.output<typeof invitationAcceptancesCreateDocumentSchema>;
}
