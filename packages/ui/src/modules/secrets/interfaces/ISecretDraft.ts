/** A new secret as the user entered it in a `SecretCreateForm`. */
export interface ISecretDraft {
  /** The name of the secret, e.g. `DATABASE_PASSWORD`. */
  readonly name: string;
  /** The value of the secret, as the user typed it. */
  readonly value: string;
}
