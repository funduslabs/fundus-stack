import type { z } from "zod";
import type { createInvitationHeadersSchema } from "../schemas/createInvitationHeadersSchema.ts";
import type { invitationsCreateDocumentSchema } from "../schemas/invitationsCreateDocumentSchema.ts";

/**
 * What `createInvitationHandler` reads from the request.
 */
export interface CreateInvitationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createInvitationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof invitationsCreateDocumentSchema>;
}
