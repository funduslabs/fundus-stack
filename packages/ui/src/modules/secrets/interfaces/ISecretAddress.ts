/** Where a secret is: its folder and its name, the parts of `secret://<folder>/<NAME>`. */
export interface ISecretAddress {
  /** The path of the folder, e.g. `/payments/db`; `/` for the root. */
  readonly path: string;
  /** The name of the secret, e.g. `DATABASE_PASSWORD`. */
  readonly name: string;
}
