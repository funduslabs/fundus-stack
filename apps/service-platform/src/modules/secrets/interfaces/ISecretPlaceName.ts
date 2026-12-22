/** Where a secret is, as a reference names it. */
export interface ISecretPlaceName {
  /** The path of the folder. */
  readonly folder: string;
  /** The name of the secret. */
  readonly name: string;
}
