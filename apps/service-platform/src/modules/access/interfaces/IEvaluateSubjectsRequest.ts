import type { z } from "zod";
import type { createEvaluationHeadersSchema } from "../schemas/createEvaluationHeadersSchema.ts";
import type { subjectEvaluationsCreateDocumentSchema } from "../schemas/subjectEvaluationsCreateDocumentSchema.ts";

/**
 * What `createSubjectEvaluationHandler` reads from the request.
 */
export interface IEvaluateSubjectsRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createEvaluationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof subjectEvaluationsCreateDocumentSchema>;
}
