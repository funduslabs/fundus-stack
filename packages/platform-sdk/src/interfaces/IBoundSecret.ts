/**
 * A secret bound to the service, as `createSecretClient` returns it. `value`
 * is not enumerable, so `JSON.stringify`, a log entry, a spread copy and
 * `console` output leave it out; reading `secret.value` is the only way to it.
 */
export interface IBoundSecret {
  /** The secret, `secret://<folder>/<NAME>`. */
  readonly reference: string;
  /** The value. Never log or store it. */
  readonly value: string;
  /** Changes with every new value; absent for a secret of a secret source. */
  readonly version?: string;
}
