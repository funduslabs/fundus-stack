import { z } from "zod";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * Query parameters of `listAuthorizedResources` (GET /authz/resources).
 */
export const listAuthorizedResourcesQuerySchema = z.object({
  /**
   * @example "mcp_gateway/server"
   */
  "filter[type]": z.string().regex(new RegExp("^[a-z0-9_/]+$", "u")),
  "filter[permission]": z.string().regex(new RegExp("^[a-z0-9_]+$", "u")),
  /**
   * Defaults to the caller.
   */
  "filter[subject]": subjectRefSchema.optional(),
  /**
   * @default 100
   */
  "page[size]": z.coerce.number().int().min(1).max(1000).default(100),
  /**
   * Cursor from `links.next`.
   */
  "page[after]": z.string().optional(),
});
