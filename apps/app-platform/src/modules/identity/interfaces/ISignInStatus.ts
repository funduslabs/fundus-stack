/** The status of a sign-in (`/auth/sign-ins`). */
export type ISignInStatus =
  | "code_sent"
  | "sso_pending"
  | "mfa_required"
  | "mfa_enrollment_required"
  | "completed"
  | "failed"
  | "expired";
