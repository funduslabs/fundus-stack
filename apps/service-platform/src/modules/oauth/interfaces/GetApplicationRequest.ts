import type { z } from "zod";
import type { getApplicationPathSchema } from "../schemas/getApplicationPathSchema.ts";
import type { getApplicationQuerySchema } from "../schemas/getApplicationQuerySchema.ts";

/**
 * What `getApplicationHandler` reads from the request.
 */
export interface GetApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getApplicationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getApplicationQuerySchema>;
}
