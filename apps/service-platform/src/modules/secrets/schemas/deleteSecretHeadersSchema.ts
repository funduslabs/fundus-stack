import { z } from "zod";

/** Header parameters of `deleteSecret` (DELETE /secrets/{id}). */
export const deleteSecretHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});
