import type { z } from "zod";
import type { subjectEvaluationsCreateDocumentSchema } from "../schemas/subjectEvaluationsCreateDocumentSchema.ts";

/**
 * The attributes of a `subject-evaluations` document: the checks to answer.
 */
export type ISubjectEvaluationsCreate =
  z.infer<typeof subjectEvaluationsCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
