import { z } from "zod";

/** Header parameters of `deleteSecretSource` (DELETE /secret-sources/{id}). */
export const deleteSecretSourceHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});
