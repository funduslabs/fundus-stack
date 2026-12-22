/** Input of `valueHmacOf`. */
export interface IValueHmacArgs {
  /** The HMAC key of the tenant. */
  readonly key: string;
  /** The secret the value belongs to. */
  readonly secretId: string;
  /** The value. */
  readonly plaintext: string;
}
