import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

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
   * `code_sent` → (`mfa_required` | `mfa_enrollment_required`) → `completed`. Too many wrong codes end in `failed`.
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z
    .enum(["code_sent", "mfa_required", "mfa_enrollment_required", "completed", "failed", "expired"])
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
