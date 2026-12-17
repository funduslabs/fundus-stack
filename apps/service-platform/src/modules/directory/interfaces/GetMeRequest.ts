import type { z } from "zod";
import type { getMeQuerySchema } from "../schemas/getMeQuerySchema.ts";

/**
 * What `getMeHandler` reads from the request.
 */
export interface GetMeRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof getMeQuerySchema>;
}
