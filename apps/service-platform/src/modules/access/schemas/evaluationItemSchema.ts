import { z } from "zod";
import { objectRefSchema } from "../../../shared/schemas/objectRefSchema.ts";

/**
 * The OpenAPI component `EvaluationItem`: a check about the caller. Strict,
 * so a `subject` is refused and never silently answered for the caller.
 */
export const evaluationItemSchema = z.strictObject({
  resource: objectRefSchema,
  permission: z.string().regex(new RegExp("^([a-z][a-z0-9-]*\\.)?[a-z0-9_]+$", "u")),
});
