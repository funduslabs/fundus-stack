/**
 * A key ring as written in `fundus.config.yaml`, after `${env:…}` and
 * `${file:…}` references are resolved.
 */
export interface IKeyRingConfig {
  /** Id of the key that encrypts; must be one of `keys`. */
  readonly active: string;
  /**
   * Every key by id: base64 of 32 random bytes (`openssl rand -base64 32`).
   * Ids are 1 to 64 letters, digits, `_` or `-`.
   */
  readonly keys: Readonly<Record<string, string>>;
}
