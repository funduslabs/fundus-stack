import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { z } from "zod";
import type { resendTenantOwnerInvitationHeadersSchema } from "../schemas/resendTenantOwnerInvitationHeadersSchema.ts";
import type { resendTenantOwnerInvitationPathSchema } from "../schemas/resendTenantOwnerInvitationPathSchema.ts";

/**
 * What `resendTenantOwnerInvitationHandler` reads from the request.
 */
export interface ResendTenantOwnerInvitationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resendTenantOwnerInvitationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resendTenantOwnerInvitationHeadersSchema>;
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
}
