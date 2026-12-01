import type { z } from "zod";
import type { getUserApplicationPathSchema } from "../schemas/getUserApplicationPathSchema.ts";
import type { getUserApplicationQuerySchema } from "../schemas/getUserApplicationQuerySchema.ts";

/**
 * What `getUserApplicationHandler` reads from the request.
 */
export interface GetUserApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getUserApplicationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getUserApplicationQuerySchema>;
}
