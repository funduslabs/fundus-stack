import type { z } from "zod";
import type { getAuthorizationPathSchema } from "../schemas/getAuthorizationPathSchema.ts";
import type { getAuthorizationQuerySchema } from "../schemas/getAuthorizationQuerySchema.ts";

/**
 * What `getAuthorizationHandler` reads from the request.
 */
export interface IGetAuthorizationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getAuthorizationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getAuthorizationQuerySchema>;
}
