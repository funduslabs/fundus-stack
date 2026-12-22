import { z } from "zod";
import { entryPathSchema } from "./entryPathSchema.ts";

/** Query parameters of `listSecretFolderEntries` (GET /secret-folders/{secretFolderId}/secret-entries). */
export const listSecretFolderEntriesQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** The path below the folder, `/` for the folder itself. */
  "filter[path]": entryPathSchema.default("/"),
  /** The attributes of `secret-entries` to return. */
  "fields[secret-entries]": z.string().optional(),
});
