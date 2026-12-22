import { z } from "zod";

/** Header parameters of `updateSecret` (PATCH /secrets/{id}). */
export const updateSecretHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});
