import type { z } from "zod";
import type { acceptInvitationRequestBodySchema } from "../schemas/acceptInvitationRequestBodySchema.ts";

/**
 * What `acceptInvitationHandler` reads from the request.
 */
export interface AcceptInvitationRequest {
  /** The validated request body. */
  readonly body: z.output<typeof acceptInvitationRequestBodySchema>;
}
