import type { z } from "zod";
import type { revokeTokenRequestBodySchema } from "../schemas/revokeTokenRequestBodySchema.ts";

/**
 * What `revokeTokenHandler` reads from the request.
 */
export interface RevokeTokenRequest {
  /** The validated request body. */
  readonly body: z.output<typeof revokeTokenRequestBodySchema>;
}
