import type { z } from "zod";
import type { listInvitationsQuerySchema } from "../schemas/listInvitationsQuerySchema.ts";

/**
 * What `listInvitationsHandler` reads from the request.
 */
export interface ListInvitationsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listInvitationsQuerySchema>;
}
