import { z } from "zod";
import { subjectEvaluationItemSchema } from "./subjectEvaluationItemSchema.ts";

/**
 * The OpenAPI component `SubjectEvaluationsCreateDocument`.
 */
export const subjectEvaluationsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("subject-evaluations"),
    attributes: z.object({
      checks: z.array(subjectEvaluationItemSchema).min(1).max(500),
    }),
  }),
});
