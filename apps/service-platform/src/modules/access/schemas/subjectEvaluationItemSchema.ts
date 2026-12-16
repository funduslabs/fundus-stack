import { evaluationItemSchema } from "./evaluationItemSchema.ts";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * The OpenAPI component `SubjectEvaluationItem`.
 */
export const subjectEvaluationItemSchema = evaluationItemSchema.extend({
  /**
   * Defaults to the caller.
   */
  subject: subjectRefSchema.optional(),
});
