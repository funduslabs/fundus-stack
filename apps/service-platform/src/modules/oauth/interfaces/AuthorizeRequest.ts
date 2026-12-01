import type { z } from "zod";
import type { authorizeQuerySchema } from "../schemas/authorizeQuerySchema.ts";

/**
 * What `authorizeHandler` reads from the request.
 */
export interface AuthorizeRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof authorizeQuerySchema>;
}
