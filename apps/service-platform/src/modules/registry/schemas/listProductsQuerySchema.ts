import { z } from "zod";

/**
 * Query parameters of `listProducts` (GET /organization/products).
 */
export const listProductsQuerySchema = z.object({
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
   * Only products whose license gives access (`trial`, `active`, `cancelled`).
   */
  "filter[licensed]": z.stringbool().optional(),
  /**
   * Only licensed products whose `<namespace>.use` the caller holds; what the host loads.
   */
  "filter[usable]": z.stringbool().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `license`.
   */
  include: z.string().optional(),
  "fields[products]": z.string().optional(),
});
