import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `SignInsAttributes`.
 */
export const signInsAttributesSchema = z.object({
  email: z.email().optional(),
  /**
   * `operator` signs in an operator: only on the operator address and only for addresses in `platform.operators`; MFA is always required.
   *
   * @default "user"
   */
  principalType: z.enum(["user", "operator"]).optional(),
  /**
   * `email_code` or `sso`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  method: z.enum(["email_code", "sso"]).optional(),
  /**
   * `code_sent` → (`mfa_required` | `mfa_enrollment_required`) → `completed`. Too many wrong codes end in `failed`. A single sign-on is `sso_pending` until the browser comes back from the identity provider, then `completed` or `failed`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z
    .enum([
      "code_sent",
      "sso_pending",
      "mfa_required",
      "mfa_enrollment_required",
      "completed",
      "failed",
      "expired",
    ])
    .optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  attemptsRemaining: z.int().min(0).optional(),
  /**
   * When `resend-code` may be called next; `null` once no resend is left or the code is verified.
   *
   * Read-only: set by the server, ignored in requests.
   */
  resendAvailableAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  expiresAt: timestampSchema.optional(),
});
