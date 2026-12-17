import { z } from "zod";

/**
 * Query parameters of `listDelegations` (GET /auth/delegations).
 */
export const listDelegationsQuerySchema = z.object({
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
  "fields[delegations]": z.string().optional(),
});
