import { z } from "zod";
import { evaluationItemSchema } from "./evaluationItemSchema.ts";

/**
 * The OpenAPI component `EvaluationRequest`.
 */
export const evaluationRequestSchema = z.object({
  items: z.array(evaluationItemSchema).min(1).max(500),
});
