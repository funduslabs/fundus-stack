/** The status of a sign-in (`/auth/sign-ins`, ADR 0014). */
export type ISignInStatus =
  | "code_sent"
  | "mfa_required"
  | "mfa_enrollment_required"
  | "completed"
  | "failed"
  | "expired";
