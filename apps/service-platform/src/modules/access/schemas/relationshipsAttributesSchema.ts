import { z } from "zod";
import { storedObjectRefSchema } from "./storedObjectRefSchema.ts";
import { storedSubjectRefSchema } from "./storedSubjectRefSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The members of `Relationship` as SpiceDB stores them; `fields[relationships]` leaves some out.
 *
 * The OpenAPI component `RelationshipsAttributes`.
 */
export const relationshipsAttributesSchema = z.object({
  resource: storedObjectRefSchema.optional(),
  relation: z.string().regex(new RegExp("^[a-z0-9_]+$", "u")).optional(),
  subject: storedSubjectRefSchema.optional(),
  expiresAt: timestampSchema.optional(),
});
