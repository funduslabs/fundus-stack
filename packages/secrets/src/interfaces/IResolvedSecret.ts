/**
 * A secret value resolved by the secret provider.
 */
export interface IResolvedSecret {
  /** The secret value. Never log, cache or store it; see `redactSecrets`. */
  readonly value: string;
}
