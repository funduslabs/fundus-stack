/**
 * An authenticator code or a recovery code, exactly one of them.
 */
export interface IMfaCode {
  /** A 6-digit code of an authenticator app. */
  readonly code?: string | undefined;
  /** A recovery code. */
  readonly recoveryCode?: string | undefined;
}
