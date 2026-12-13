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
   * Only products that are enabled for the organization (or, `false`, only those that are not).
   */
  "filter[enabled]": z.stringbool().optional(),
  /**
   * Only enabled products whose `<namespace>.use` the caller holds (or, `false`, the others); what the host loads.
   */
  "filter[usable]": z.stringbool().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`.
   */
  sort: z.string().optional(),
  "fields[products]": z.string().optional(),
});
