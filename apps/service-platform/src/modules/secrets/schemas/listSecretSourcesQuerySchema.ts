import { z } from "zod";

/** Query parameters of `listSecretSources` (GET /secret-sources). */
export const listSecretSourcesQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Sources whose name contains this text. */
  "filter[search]": z.string().min(2).optional(),
  /** Comma-separated, `-` for descending. Fields: `name`, `createdAt`. */
  sort: z.string().optional(),
  /** The attributes of `secret-sources` to return. */
  "fields[secret-sources]": z.string().optional(),
});
