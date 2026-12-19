import type { z } from "zod";
import type { getInvitationPathSchema } from "../schemas/getInvitationPathSchema.ts";
import type { getInvitationQuerySchema } from "../schemas/getInvitationQuerySchema.ts";

/**
 * What `getInvitationHandler` reads from the request.
 */
export interface IGetInvitationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getInvitationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getInvitationQuerySchema>;
}
