import type { z } from "zod";
import type { getMeQuerySchema } from "../schemas/getMeQuerySchema.ts";

/**
 * What `getMeHandler` reads from the request.
 */
export interface IGetMeRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof getMeQuerySchema>;
}
