/** Sign-in with a 6-digit one-time code sent to the email address. At most one per list. */
export interface IEmailCodeMethod {
  /** Discriminates the sign-in method. */
  readonly type: "email-code";
  /**
   * Single sign-on is enforced: the screen leads with single sign-on and offers
   * the code form only for emergency (break-glass) accounts. A presentation
   * hint; the server enforces who may sign in with a code.
   */
  readonly isBreakGlassOnly?: boolean;
}
