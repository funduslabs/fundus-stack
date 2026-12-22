import { z } from "zod";

/** Query parameters of `listSecretFolderSubfolders` (GET /secret-folders/{secretFolderId}/secret-folders). */
export const listSecretFolderSubfoldersQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Comma-separated, `-` for descending. Fields: `path`, `createdAt`. */
  sort: z.string().optional(),
  /** The attributes of `secret-folders` to return. */
  "fields[secret-folders]": z.string().optional(),
});
