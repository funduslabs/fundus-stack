/**
 * Where the sign-in stands. The host maps the status of the platform's
 * `/auth/sign-ins` API one to one (ADR 0014); the screen invents no state.
 */
export type ILoginStep =
  /** No sign-in yet, or one that `failed` or `expired` (pass `error`). */
  | { readonly kind: "email" }
  /** `code_sent`. */
  | {
      readonly kind: "email-code";
      /** The address the code was sent to, as entered. */
      readonly email: string;
      /** When a new code may be requested; `null` once no resend is left. */
      readonly resendAvailableAt: string | null;
      /** How many wrong codes the sign-in still accepts. */
      readonly attemptsRemaining?: number | undefined;
    }
  /** `mfa_required`. */
  | { readonly kind: "mfa" }
  /**
   * `mfa_enrollment_required`. Without `otpauthUri` the screen asks for the
   * app's name; with the URI from `enroll-mfa` it shows the QR code.
   */
  | { readonly kind: "mfa-enrollment"; readonly otpauthUri?: string | undefined }
  /** `completed` with `meta.recoveryCodes`: shown once, then confirmed. */
  | { readonly kind: "recovery-codes"; readonly recoveryCodes: readonly string[] };
