import { z } from "zod";

/**
 * Query parameters of `getServiceAccountCredential` (GET /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}).
 */
export const getServiceAccountCredentialQuerySchema = z.object({
  "fields[service-account-credentials]": z.string().optional(),
});
