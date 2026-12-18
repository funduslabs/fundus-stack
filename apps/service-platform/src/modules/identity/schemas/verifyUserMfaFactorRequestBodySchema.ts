import { z } from "zod";

/**
 * Request body of `verifyUserMfaFactor` (POST /organization/users/{userId}/mfa-factors/{id}/verify).
 */
export const verifyUserMfaFactorRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("mfa-codes"),
    attributes: z.object({
      code: z.string().regex(new RegExp("^[0-9]{6}$", "u")),
    }),
  }),
});
