import { z } from "zod";

/** Query parameters of `getSecretSource` (GET /secret-sources/{id}). */
export const getSecretSourceQuerySchema = z.object({
  /** The attributes of `secret-sources` to return. */
  "fields[secret-sources]": z.string().optional(),
});
