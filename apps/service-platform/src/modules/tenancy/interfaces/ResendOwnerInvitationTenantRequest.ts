import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { z } from "zod";
import type { resendOwnerInvitationTenantHeadersSchema } from "../schemas/resendOwnerInvitationTenantHeadersSchema.ts";
import type { resendOwnerInvitationTenantPathSchema } from "../schemas/resendOwnerInvitationTenantPathSchema.ts";

/**
 * What `resendOwnerInvitationTenantHandler` reads from the request.
 */
export interface ResendOwnerInvitationTenantRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resendOwnerInvitationTenantPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resendOwnerInvitationTenantHeadersSchema>;
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
}
