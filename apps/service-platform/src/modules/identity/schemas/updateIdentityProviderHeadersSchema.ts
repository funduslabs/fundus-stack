import { z } from "zod";

/**
 * Header parameters of `updateIdentityProvider` (PATCH /identity-providers/{id}).
 */
export const updateIdentityProviderHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
