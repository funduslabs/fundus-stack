import type { z } from "zod";
import type { evaluationsCreateDocumentSchema } from "../schemas/evaluationsCreateDocumentSchema.ts";

/**
 * The attributes of an `evaluations` document: the checks to answer.
 */
export type EvaluationsCreate = z.output<typeof evaluationsCreateDocumentSchema>["data"]["attributes"];
