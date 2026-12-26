/** Where a secret is: the parsed form of `secret://<folder>/<NAME>` (`ISecretUri` of `@fundusstack/platform-sdk/secrets`). */
export interface ISecretLocation {
  /** The path of the folder with its leading `/`, such as `/payments/db`; `/` for the top level. */
  readonly folder: string;
  /** The name, such as `DB_PASSWORD`. */
  readonly name: string;
}
