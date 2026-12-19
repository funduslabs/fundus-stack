import type { z } from "zod";
import type { getApplicationPathSchema } from "../schemas/getApplicationPathSchema.ts";
import type { getApplicationQuerySchema } from "../schemas/getApplicationQuerySchema.ts";

/**
 * What `getApplicationHandler` reads from the request.
 */
export interface IGetApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getApplicationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getApplicationQuerySchema>;
}
