import type { z } from "zod";
import type { revokeUserTokenPathSchema } from "../schemas/revokeUserTokenPathSchema.ts";

/**
 * What `revokeUserTokenHandler` reads from the request.
 */
export interface RevokeUserTokenRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeUserTokenPathSchema>;
}
