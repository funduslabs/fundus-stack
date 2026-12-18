import type { z } from "zod";
import type { createEvaluationHeadersSchema } from "../schemas/createEvaluationHeadersSchema.ts";
import type { subjectEvaluationsCreateDocumentSchema } from "../schemas/subjectEvaluationsCreateDocumentSchema.ts";

/**
 * What `createSubjectEvaluationHandler` reads from the request.
 */
export interface EvaluateSubjectsRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createEvaluationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof subjectEvaluationsCreateDocumentSchema>;
}
