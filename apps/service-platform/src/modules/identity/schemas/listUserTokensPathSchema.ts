import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listUserTokens` (GET /organization/users/{id}/tokens).
 */
export const listUserTokensPathSchema = z.object({
  id: idSchema,
});
