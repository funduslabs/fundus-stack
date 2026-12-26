/**
 * A reference to a secret of the secrets feature of the platform, written
 * `secret://<folder>/<NAME>`, such as `secret://payments/db/DB_PASSWORD`.
 * Products store the reference, never the value; the platform resolves it
 * for the services it is bound to.
 */
export interface ISecretUri {
  /** The path of the folder, `/` for the top level, such as `/payments/db`. */
  readonly folder: string;
  /** The name of the secret, such as `DB_PASSWORD`. */
  readonly name: string;
}
