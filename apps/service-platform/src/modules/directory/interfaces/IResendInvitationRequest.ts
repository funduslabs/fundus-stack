import type { z } from "zod";
import type { resendInvitationPathSchema } from "../schemas/resendInvitationPathSchema.ts";
import type { resendInvitationHeadersSchema } from "../schemas/resendInvitationHeadersSchema.ts";

/**
 * What `resendInvitationHandler` reads from the request.
 */
export interface IResendInvitationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof resendInvitationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof resendInvitationHeadersSchema>;
}
