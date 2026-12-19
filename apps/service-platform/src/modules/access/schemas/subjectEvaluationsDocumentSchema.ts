import { z } from "zod";

/**
 * The OpenAPI component `SubjectEvaluationsDocument`.
 */
export const subjectEvaluationsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("subject-evaluations"),
    id: z.uuid(),
    attributes: z.object({
      /**
       * One per check, in the order of `checks`.
       */
      results: z.array(z.object({ isAllowed: z.boolean() })),
    }),
  }),
});
