import { z } from "zod";

/** Query parameters of `getSecretFolder` (GET /secret-folders/{id}). */
export const getSecretFolderQuerySchema = z.object({
  /** The attributes of `secret-folders` to return. */
  "fields[secret-folders]": z.string().optional(),
});
