import type { z } from "zod";
import type { getSignInPathSchema } from "../schemas/getSignInPathSchema.ts";
import type { getSignInQuerySchema } from "../schemas/getSignInQuerySchema.ts";

/**
 * What `getSignInHandler` reads from the request.
 */
export interface IGetSignInRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSignInPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSignInQuerySchema>;
}
