import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listServiceAccountCredentials` (GET /organization/service-accounts/{id}/credentials).
 */
export const listServiceAccountCredentialsPathSchema = z.object({
  id: idSchema,
});
