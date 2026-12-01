import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeUserToken` (DELETE /organization/users/{id}/tokens/{tokenId}).
 */
export const revokeUserTokenPathSchema = z.object({
  id: idSchema,
  tokenId: idSchema,
});
