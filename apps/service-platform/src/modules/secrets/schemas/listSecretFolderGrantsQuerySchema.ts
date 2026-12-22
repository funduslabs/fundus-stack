import { z } from "zod";

/** Query parameters of `listSecretFolderGrants` (GET /secret-folders/{secretFolderId}/secret-folder-grants). */
export const listSecretFolderGrantsQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** `false`: only rights given on this folder; `true`: only those given above. */
  "filter[isInherited]": z.stringbool().optional(),
  /** Comma-separated, `-` for descending. Fields: `createdAt`. */
  sort: z.string().optional(),
  /** The attributes of `secret-folder-grants` to return. */
  "fields[secret-folder-grants]": z.string().optional(),
});
