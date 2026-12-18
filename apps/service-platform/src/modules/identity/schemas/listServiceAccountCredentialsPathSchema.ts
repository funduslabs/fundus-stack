import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listServiceAccountCredentials` (GET /organization/service-accounts/{serviceAccountId}/service-account-credentials).
 */
export const listServiceAccountCredentialsPathSchema = z.object({
  serviceAccountId: idSchema,
});
