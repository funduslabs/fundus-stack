/**
 * One version of a KV v2 secret, as read and cached.
 */
export interface KvSecret {
  /** The fields of the secret. */
  readonly data: Readonly<Record<string, string>>;
  /** Its version. */
  readonly version: number;
}
