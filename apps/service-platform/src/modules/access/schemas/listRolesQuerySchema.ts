import { z } from "zod";

/**
 * Query parameters of `listRoles` (GET /organization/roles).
 */
export const listRolesQuerySchema = z.object({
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
  /**
   * Comma-separated values match any: `owner`, `admin`, `member`, `none`.
   */
  "filter[builtIn]": z.string().optional(),
  /**
   * Roles that contain any of these permission ids (comma-separated).
   */
  "filter[permission]": z.string().optional(),
  "filter[search]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`, `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `permissions`.
   */
  include: z.string().optional(),
  "fields[roles]": z.string().optional(),
});
