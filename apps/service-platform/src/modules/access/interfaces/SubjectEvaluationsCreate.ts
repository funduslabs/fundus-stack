import type { z } from "zod";
import type { subjectEvaluationsCreateDocumentSchema } from "../schemas/subjectEvaluationsCreateDocumentSchema.ts";

/**
 * The attributes of a `subject-evaluations` document: the checks to answer.
 */
export type SubjectEvaluationsCreate = z.output<
  typeof subjectEvaluationsCreateDocumentSchema
>["data"]["attributes"];
