import type { z } from "zod";
import type { resendInvitationPathSchema } from "../schemas/resendInvitationPathSchema.ts";
import type { resendInvitationHeadersSchema } from "../schemas/resendInvitationHeadersSchema.ts";

/**
 * What `resendInvitationHandler` reads from the request.
 */
export interface ResendInvitationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resendInvitationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resendInvitationHeadersSchema>;
}
