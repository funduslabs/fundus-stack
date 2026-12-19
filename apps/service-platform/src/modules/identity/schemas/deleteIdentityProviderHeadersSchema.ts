import { z } from "zod";

/**
 * Header parameters of `deleteIdentityProvider` (DELETE /identity-providers/{id}).
 */
export const deleteIdentityProviderHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
