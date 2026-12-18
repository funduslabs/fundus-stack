import { z } from "zod";

/**
 * Header parameters of `createServiceAccountCredential` (POST /organization/service-accounts/{serviceAccountId}/service-account-credentials).
 */
export const createServiceAccountCredentialHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
