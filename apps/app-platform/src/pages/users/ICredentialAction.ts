/** A change of a user's credentials and the toast that confirms it. */
export interface ICredentialAction {
  /** `POST` to reset an authenticator app, `DELETE` to end sessions. */
  readonly method: "POST" | "DELETE";
  /** The path of the change. */
  readonly path: string;
  /** The confirmation. */
  readonly done: string;
}
