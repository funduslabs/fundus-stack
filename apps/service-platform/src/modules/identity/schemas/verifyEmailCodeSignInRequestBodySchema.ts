import { z } from "zod";

/**
 * Request body of `verifyEmailCodeSignIn` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifyEmailCodeSignInRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("sign-in-codes"),
    attributes: z.object({
      code: z.string().regex(new RegExp("^[0-9]{6}$", "u")),
    }),
  }),
});
