import type { z } from "zod";
import type { getUserApplicationPathSchema } from "../schemas/getUserApplicationPathSchema.ts";
import type { getUserApplicationQuerySchema } from "../schemas/getUserApplicationQuerySchema.ts";

/**
 * What `getUserApplicationHandler` reads from the request.
 */
export interface IGetUserApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getUserApplicationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getUserApplicationQuerySchema>;
}
