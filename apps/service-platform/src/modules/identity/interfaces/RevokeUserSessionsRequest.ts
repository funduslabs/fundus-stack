import type { z } from "zod";
import type { revokeUserSessionsPathSchema } from "../schemas/revokeUserSessionsPathSchema.ts";

/**
 * What `revokeUserSessionsHandler` reads from the request.
 */
export interface RevokeUserSessionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeUserSessionsPathSchema>;
}
