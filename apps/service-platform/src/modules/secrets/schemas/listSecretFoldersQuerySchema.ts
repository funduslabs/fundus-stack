import { z } from "zod";
import { secretRightSchema } from "./secretRightSchema.ts";

/** Query parameters of `listSecretFolders` (GET /secret-folders). */
export const listSecretFoldersQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Exact paths, comma-separated: `/` for the root, `/payments/db`. */
  "filter[path]": z.string().optional(),
  /** Folders whose path contains this text. */
  "filter[search]": z.string().min(2).optional(),
  /** Only those on which the caller holds this right; `list` by default. */
  "filter[right]": secretRightSchema.default("list"),
  /** Comma-separated, `-` for descending. Fields: `path`, `createdAt`. */
  sort: z.string().optional(),
  /** The attributes of `secret-folders` to return. */
  "fields[secret-folders]": z.string().optional(),
});
