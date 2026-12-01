import type { z } from "zod";
import type { updateInvitationPathSchema } from "../schemas/updateInvitationPathSchema.ts";
import type { updateInvitationHeadersSchema } from "../schemas/updateInvitationHeadersSchema.ts";
import type { invitationsUpdateDocumentSchema } from "../schemas/invitationsUpdateDocumentSchema.ts";

/**
 * What `updateInvitationHandler` reads from the request.
 */
export interface UpdateInvitationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateInvitationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateInvitationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof invitationsUpdateDocumentSchema>;
}
