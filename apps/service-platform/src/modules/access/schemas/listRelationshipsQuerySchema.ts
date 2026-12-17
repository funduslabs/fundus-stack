import { z } from "zod";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * Query parameters of `listRelationships` (GET /authz/relationships).
 */
export const listRelationshipsQuerySchema = z.object({
  "filter[resourceType]": z.string().regex(new RegExp("^[a-z0-9_/-]+$", "u")).optional(),
  "filter[resourceId]": z.string().optional(),
  "filter[relation]": z.string().optional(),
  "filter[subject]": subjectRefSchema.optional(),
  /**
   * @default 50
   */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /**
   * Cursor from `links.next`.
   */
  "page[after]": z.string().optional(),
  /**
   * Cursor from `links.prev`.
   */
  "page[before]": z.string().optional(),
  "fields[relationships]": z.string().optional(),
});
