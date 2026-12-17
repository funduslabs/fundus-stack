/** A proof of identity for confirming the session: a code of an authenticator app or a recovery code. */
export interface IReauthentication {
  /** `code` for the six digits of an app, `recoveryCode` for a recovery code. */
  readonly kind: "code" | "recoveryCode";
  /** What the user entered. */
  readonly value: string;
}
