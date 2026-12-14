import { z } from "zod";
import { evaluationItemSchema } from "./evaluationItemSchema.ts";

/**
 * The OpenAPI component `EvaluationsCreateDocument`.
 */
export const evaluationsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("evaluations"),
    attributes: z.object({
      checks: z.array(evaluationItemSchema).min(1).max(500),
    }),
  }),
});
