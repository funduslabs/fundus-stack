import { z } from "zod";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * Query parameters of `deleteRelationships` (DELETE /authz/relationships).
 */
export const deleteRelationshipsQuerySchema = z.object({
  "filter[resourceType]": z.string().regex(new RegExp("^[a-z0-9_/-]+$", "u")),
  "filter[resourceId]": z.string().optional(),
  "filter[relation]": z.string().optional(),
  "filter[subject]": subjectRefSchema.optional(),
});
