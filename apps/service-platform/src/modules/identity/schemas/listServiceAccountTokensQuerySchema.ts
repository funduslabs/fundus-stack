import { z } from "zod";

/**
 * Query parameters of `listServiceAccountTokens` (GET /organization/service-accounts/{id}/tokens).
 */
export const listServiceAccountTokensQuerySchema = z.object({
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
   * Comma-separated, `-` for descending. Fields: `createdAt`, `lastUsedAt`.
   */
  sort: z.string().optional(),
  "fields[api-tokens]": z.string().optional(),
});
