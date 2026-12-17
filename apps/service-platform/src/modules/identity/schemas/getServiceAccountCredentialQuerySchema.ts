import { z } from "zod";

/**
 * Query parameters of `getServiceAccountCredential` (GET /organization/service-accounts/{id}/credentials/{credentialId}).
 */
export const getServiceAccountCredentialQuerySchema = z.object({
  "fields[service-account-credentials]": z.string().optional(),
});
