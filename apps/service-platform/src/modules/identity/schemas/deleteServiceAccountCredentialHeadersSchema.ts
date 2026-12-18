import { z } from "zod";

/**
 * Header parameters of `deleteServiceAccountCredential` (DELETE /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}).
 */
export const deleteServiceAccountCredentialHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
