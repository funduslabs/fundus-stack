import { z } from "zod";

/**
 * Header parameters of `deleteUserMfaFactor` (DELETE /auth/mfa-factors/{id}).
 */
export const deleteUserMfaFactorHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
