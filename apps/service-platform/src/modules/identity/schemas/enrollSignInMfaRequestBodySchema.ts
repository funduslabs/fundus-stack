import { z } from "zod";

/**
 * Request body of `enrollSignInMfa` (POST /auth/sign-ins/{id}/enroll-mfa).
 */
export const enrollSignInMfaRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("mfa-factors"),
    attributes: z.object({
      name: z.string().min(1).max(120),
    }),
  }),
});
