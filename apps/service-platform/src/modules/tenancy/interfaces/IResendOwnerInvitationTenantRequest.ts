import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { z } from "zod";
import type { resendOwnerInvitationTenantHeadersSchema } from "../schemas/resendOwnerInvitationTenantHeadersSchema.ts";
import type { resendOwnerInvitationTenantPathSchema } from "../schemas/resendOwnerInvitationTenantPathSchema.ts";

/**
 * What `resendOwnerInvitationTenantHandler` reads from the request.
 */
export interface IResendOwnerInvitationTenantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof resendOwnerInvitationTenantPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof resendOwnerInvitationTenantHeadersSchema>;
  /** The steps of directory, passed in by the route. */
  readonly directory: IDirectoryOperations;
}
