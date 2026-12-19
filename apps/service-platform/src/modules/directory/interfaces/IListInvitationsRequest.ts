import type { z } from "zod";
import type { listInvitationsQuerySchema } from "../schemas/listInvitationsQuerySchema.ts";

/**
 * What `listInvitationsHandler` reads from the request.
 */
export interface IListInvitationsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listInvitationsQuerySchema>;
}
