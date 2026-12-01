import { z } from "zod";

/**
 * The OpenAPI component `EvaluationResult`.
 */
export const evaluationResultSchema = z.object({
  /**
   * One per item, in the order of `items`.
   */
  results: z.array(
    z.object({
      allowed: z.boolean(),
    }),
  ),
});
