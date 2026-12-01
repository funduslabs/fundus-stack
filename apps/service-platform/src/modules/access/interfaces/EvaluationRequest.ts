import type { z } from "zod";
import type { evaluationRequestSchema } from "../schemas/evaluationRequestSchema.ts";

/**
 * The OpenAPI component `EvaluationRequest`, as its zod schema outputs it.
 */
export type EvaluationRequest = z.output<typeof evaluationRequestSchema>;
