import type { z } from "zod";
import type { evaluateHeadersSchema } from "../schemas/evaluateHeadersSchema.ts";
import type { evaluationsCreateDocumentSchema } from "../schemas/evaluationsCreateDocumentSchema.ts";

/**
 * What `evaluateHandler` reads from the request.
 */
export interface EvaluateRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof evaluateHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof evaluationsCreateDocumentSchema>;
}
