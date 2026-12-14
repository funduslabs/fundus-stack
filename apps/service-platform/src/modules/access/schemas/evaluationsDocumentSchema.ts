import { z } from "zod";

/**
 * The OpenAPI component `EvaluationsDocument`.
 */
export const evaluationsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("evaluations"),
    id: z.string(),
    attributes: z.object({
      /**
       * One per check, in the order of `checks`.
       */
      results: z.array(z.object({ allowed: z.boolean() })),
    }),
  }),
});
