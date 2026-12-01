import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listServiceAccountTokens` (GET /organization/service-accounts/{id}/tokens).
 */
export const listServiceAccountTokensPathSchema = z.object({
  id: idSchema,
});
