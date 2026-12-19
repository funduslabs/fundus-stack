import { z } from "zod";
import type { IEvaluation } from "../interfaces/IEvaluation.ts";

/** zod schema of an `evaluations` or `subject-evaluations` resource: one result per check. */
export const evaluationSchema: z.ZodType<IEvaluation> = z.object({
  results: z.array(z.object({ isAllowed: z.boolean() })),
});
