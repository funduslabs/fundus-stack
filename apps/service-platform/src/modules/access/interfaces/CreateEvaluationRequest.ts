import type { z } from "zod";
import type { createEvaluationHeadersSchema } from "../schemas/createEvaluationHeadersSchema.ts";
import type { evaluationsCreateDocumentSchema } from "../schemas/evaluationsCreateDocumentSchema.ts";

/**
 * What `createEvaluationHandler` reads from the request.
 */
export interface CreateEvaluationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createEvaluationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof evaluationsCreateDocumentSchema>;
}
