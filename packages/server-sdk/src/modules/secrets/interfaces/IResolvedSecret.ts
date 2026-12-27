/**
 * A resolved secret value.
 */
export interface IResolvedSecret {
  /** The secret value. Never log, cache or store it; see `redactSecrets`. */
  readonly value: string;
}
