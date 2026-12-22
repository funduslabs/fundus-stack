import { z } from "zod";

/** Query parameters of `listSecretFolderSecrets` (GET /secret-folders/{secretFolderId}/secrets). */
export const listSecretFolderSecretsQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Comma-separated, `-` for descending. Fields: `name`, `createdAt`, `updatedAt`. */
  sort: z.string().optional(),
  /** The attributes of `secrets` to return. */
  "fields[secrets]": z.string().optional(),
});
