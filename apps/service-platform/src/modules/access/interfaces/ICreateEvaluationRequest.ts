import type { z } from "zod";
import type { createEvaluationHeadersSchema } from "../schemas/createEvaluationHeadersSchema.ts";
import type { evaluationsCreateDocumentSchema } from "../schemas/evaluationsCreateDocumentSchema.ts";

/**
 * What `createEvaluationHandler` reads from the request.
 */
export interface ICreateEvaluationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createEvaluationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof evaluationsCreateDocumentSchema>;
}
