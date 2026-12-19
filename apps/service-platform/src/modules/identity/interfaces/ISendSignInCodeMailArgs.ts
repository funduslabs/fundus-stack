/**
 * The mail with a sign-in code.
 */
export interface ISendSignInCodeMailArgs {
  /** The address signing in. */
  readonly to: string;
  /** The 6-digit code. */
  readonly code: string;
}
