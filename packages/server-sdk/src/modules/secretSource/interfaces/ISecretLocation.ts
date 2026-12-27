/** Where a secret lies in a secret source. */
export interface ISecretLocation {
  /** The path of its folder (`isSecretPath`), such as `/payments/db`. */
  readonly path: string;
  /** Its name (`isSecretName`), such as `DB_PASSWORD`. */
  readonly name: string;
}
