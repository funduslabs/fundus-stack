import type { z } from "zod";
import type { tokenRequestBodySchema } from "../schemas/tokenRequestBodySchema.ts";

/**
 * What `tokenHandler` reads from the request.
 */
export interface TokenRequest {
  /** The validated request body. */
  readonly body: z.output<typeof tokenRequestBodySchema>;
}
