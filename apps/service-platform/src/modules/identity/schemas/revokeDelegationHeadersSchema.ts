import { z } from "zod";

/**
 * Header parameters of `revokeDelegation` (DELETE /auth/delegations/{id}).
 */
export const revokeDelegationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
