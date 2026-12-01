import { z } from "zod";

/**
 * Request body of `verifySignInEmailCode` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifySignInEmailCodeRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("sign-in-codes"),
    attributes: z.object({
      code: z.string().regex(new RegExp("^[0-9]{6}$", "u")),
    }),
  }),
});
