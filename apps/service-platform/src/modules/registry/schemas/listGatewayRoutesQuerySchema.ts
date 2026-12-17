import { z } from "zod";

/**
 * Query parameters of `listGatewayRoutes` (GET /gateway-routes).
 */
export const listGatewayRoutesQuerySchema = z.object({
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
   * Comma-separated, `-` for descending. Fields: `target`, `createdAt`.
   */
  sort: z.string().optional(),
  "fields[gateway-routes]": z.string().optional(),
});
