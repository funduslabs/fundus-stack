import type { z } from "zod";
import type { getSignInPathSchema } from "../schemas/getSignInPathSchema.ts";
import type { getSignInQuerySchema } from "../schemas/getSignInQuerySchema.ts";

/**
 * What `getSignInHandler` reads from the request.
 */
export interface GetSignInRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getSignInPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getSignInQuerySchema>;
}
