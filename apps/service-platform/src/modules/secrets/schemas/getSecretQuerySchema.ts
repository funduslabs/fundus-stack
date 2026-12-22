import { z } from "zod";

/** Query parameters of `getSecret` (GET /secrets/{id}). */
export const getSecretQuerySchema = z.object({
  /** The attributes of `secrets` to return. */
  "fields[secrets]": z.string().optional(),
});
