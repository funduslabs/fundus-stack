import { z } from "zod";

/**
 * Request body of `reauthenticateCurrentSession` (POST /auth/sessions/current/reauthenticate).
 */
export const reauthenticateCurrentSessionRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("mfa-codes"),
    attributes: z
      .object({
        code: z.string().regex(new RegExp("^[0-9]{6}$", "u")).optional(),
        recoveryCode: z.string().optional(),
      })
      .refine((value) => Object.keys(value).length >= 1, { message: "Expected at least 1 member(s)" })
      .refine((value) => Object.keys(value).length <= 1, { message: "Expected at most 1 member(s)" }),
  }),
});
