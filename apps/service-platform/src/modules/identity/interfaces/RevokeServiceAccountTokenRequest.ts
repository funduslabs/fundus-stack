import type { z } from "zod";
import type { revokeServiceAccountTokenPathSchema } from "../schemas/revokeServiceAccountTokenPathSchema.ts";

/**
 * What `revokeServiceAccountTokenHandler` reads from the request.
 */
export interface RevokeServiceAccountTokenRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeServiceAccountTokenPathSchema>;
}
