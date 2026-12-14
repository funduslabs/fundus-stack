import { z } from "zod";
import { objectRefSchema } from "../../../shared/schemas/objectRefSchema.ts";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * The OpenAPI component `EvaluationItem`.
 */
export const evaluationItemSchema = z.object({
  resource: objectRefSchema,
  permission: z.string().regex(new RegExp("^([a-z][a-z0-9-]*\\.)?[a-z0-9_]+$", "u")),
  /**
   * Defaults to the caller.
   */
  subject: subjectRefSchema.optional(),
});
