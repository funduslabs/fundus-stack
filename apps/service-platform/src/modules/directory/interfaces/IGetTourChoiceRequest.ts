import type { z } from "zod";
import type { getTourChoiceQuerySchema } from "../schemas/getTourChoiceQuerySchema.ts";

/**
 * What `getTourChoiceHandler` reads from the request.
 */
export interface IGetTourChoiceRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof getTourChoiceQuerySchema>;
}
