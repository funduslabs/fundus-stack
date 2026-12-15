import { z } from "zod";

/**
 * Header parameters of `deleteLocalModule` (DELETE /auth/local-modules/{id}).
 */
export const deleteLocalModuleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
