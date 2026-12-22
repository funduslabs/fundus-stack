import { z } from "zod";

/** Header parameters of `createSecretBinding` (POST /secret-bindings). */
export const createSecretBindingHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
