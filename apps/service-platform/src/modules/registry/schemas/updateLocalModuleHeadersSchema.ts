import { z } from "zod";

/**
 * Header parameters of `updateLocalModule` (PATCH /auth/local-modules/{id}).
 */
export const updateLocalModuleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
