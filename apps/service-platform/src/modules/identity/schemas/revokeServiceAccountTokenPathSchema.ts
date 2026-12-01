import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeServiceAccountToken` (DELETE /organization/service-accounts/{id}/tokens/{tokenId}).
 */
export const revokeServiceAccountTokenPathSchema = z.object({
  id: idSchema,
  tokenId: idSchema,
});
