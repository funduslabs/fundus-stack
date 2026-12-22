import { z } from "zod";

/** Header parameters of `updateSecretSource` (PATCH /secret-sources/{id}). */
export const updateSecretSourceHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});
