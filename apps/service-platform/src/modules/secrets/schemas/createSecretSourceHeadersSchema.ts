import { z } from "zod";

/** Header parameters of `createSecretSource` (POST /secret-sources). */
export const createSecretSourceHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
