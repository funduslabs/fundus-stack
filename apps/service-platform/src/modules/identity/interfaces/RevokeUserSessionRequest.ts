import type { z } from "zod";
import type { revokeUserSessionHeadersSchema } from "../schemas/revokeUserSessionHeadersSchema.ts";
import type { revokeUserSessionPathSchema } from "../schemas/revokeUserSessionPathSchema.ts";

/**
 * What `revokeUserSessionHandler` reads from the request.
 */
export interface RevokeUserSessionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeUserSessionPathSchema>;
  /** The validated headers. */
  readonly headers: z.output<typeof revokeUserSessionHeadersSchema>;
}
