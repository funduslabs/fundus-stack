import type { z } from "zod";
import type { getAuthorizationPathSchema } from "../schemas/getAuthorizationPathSchema.ts";
import type { getAuthorizationQuerySchema } from "../schemas/getAuthorizationQuerySchema.ts";

/**
 * What `getAuthorizationHandler` reads from the request.
 */
export interface GetAuthorizationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getAuthorizationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getAuthorizationQuerySchema>;
}
