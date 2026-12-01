/**
 * What `redactSecrets` hides besides fields with secret names.
 */
export interface RedactSecretsOptions {
  /** Known secret values; every occurrence inside a string is replaced. */
  readonly secrets?: readonly string[];
}
