import type { z } from "zod";
import type { evaluationsCreateDocumentSchema } from "../schemas/evaluationsCreateDocumentSchema.ts";

/**
 * The attributes of an `evaluations` document: the checks to answer.
 */
export type IEvaluationsCreate =
  z.infer<typeof evaluationsCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
