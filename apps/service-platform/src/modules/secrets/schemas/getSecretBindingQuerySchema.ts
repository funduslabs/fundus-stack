import { z } from "zod";

/** Query parameters of `getSecretBinding` (GET /secret-bindings/{id}). */
export const getSecretBindingQuerySchema = z.object({
  /** The attributes of `secret-bindings` to return. */
  "fields[secret-bindings]": z.string().optional(),
});
