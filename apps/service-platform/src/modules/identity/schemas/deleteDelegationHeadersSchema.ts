import { z } from "zod";

/**
 * Header parameters of `deleteDelegation` (DELETE /auth/delegations/{id}).
 */
export const deleteDelegationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
