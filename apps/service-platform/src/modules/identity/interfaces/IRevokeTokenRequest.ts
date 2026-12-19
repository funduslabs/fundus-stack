import type { z } from "zod";
import type { revokeTokenRequestBodySchema } from "../schemas/revokeTokenRequestBodySchema.ts";

/**
 * What `revokeTokenHandler` reads from the request.
 */
export interface IRevokeTokenRequest {
  /** The validated request body. */
  readonly body: z.infer<typeof revokeTokenRequestBodySchema>;
}
