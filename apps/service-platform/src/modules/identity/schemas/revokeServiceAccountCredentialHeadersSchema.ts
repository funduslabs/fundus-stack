import { z } from "zod";

/**
 * Header parameters of `revokeServiceAccountCredential` (DELETE /organization/service-accounts/{id}/credentials/{credentialId}).
 */
export const revokeServiceAccountCredentialHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
