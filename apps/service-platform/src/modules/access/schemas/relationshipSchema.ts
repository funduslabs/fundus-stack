import { z } from "zod";
import { objectRefSchema } from "../../../shared/schemas/objectRefSchema.ts";
import { subjectRefSchema } from "./subjectRefSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `Relationship`.
 */
export const relationshipSchema = z.object({
  resource: objectRefSchema,
  relation: z.string().regex(new RegExp("^[a-z0-9_]+$", "u")),
  subject: subjectRefSchema,
  /**
   * Optional expiring relationship.
   */
  expiresAt: timestampSchema.optional(),
});
