/** A value of a secret as it is stored: both parts are ciphertexts. */
export interface IEncryptedValue {
  /** The value, encrypted with the data key. */
  readonly value: string;
  /** The data key, encrypted with the key of the tenant. */
  readonly dataKey: string;
}
