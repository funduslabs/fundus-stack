/** How the user signed in to the session of the page (`GET /auth/sessions/current`). */
export interface ICurrentSession {
  /** `sso`: the identity provider asked for the second factor. */
  readonly method: "email_code" | "sso";
  /** An emergency account, which always needs an authenticator app. */
  readonly isBreakGlass: boolean;
}
