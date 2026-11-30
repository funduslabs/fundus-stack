/**
 * Whose tokens an operation is about: a user (personal access tokens) or
 * a service account (API tokens), as named by the path.
 */
export interface TokenHolder {
  /** `user` or `service_account`. */
  readonly type: "user" | "service_account";
  /** Id of the user or service account of the path. */
  readonly id: string;
}
