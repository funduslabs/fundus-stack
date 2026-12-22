import { z } from "zod";

/** Header parameters of `deleteSecretBinding` (DELETE /secret-bindings/{id}). */
export const deleteSecretBindingHeadersSchema = z.object({
  /** Strong `ETag` of the resource; checked when sent. */
  "if-match": z.string().optional(),
});
