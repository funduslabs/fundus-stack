import { z } from "zod";
import { secretRightSchema } from "./secretRightSchema.ts";

/** Query parameters of `listSecrets` (GET /secrets). */
export const listSecretsQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Exact paths of folders, comma-separated. */
  "filter[path]": z.string().optional(),
  /** Exact names, comma-separated. */
  "filter[name]": z.string().optional(),
  /** Secrets whose name or path contains this text. */
  "filter[search]": z.string().min(2).optional(),
  /** Only those on which the caller holds this right; `list` by default. */
  "filter[right]": secretRightSchema.default("list"),
  /** Comma-separated, `-` for descending. Fields: `name`, `createdAt`, `updatedAt`. */
  sort: z.string().optional(),
  /** The attributes of `secrets` to return. */
  "fields[secrets]": z.string().optional(),
});
