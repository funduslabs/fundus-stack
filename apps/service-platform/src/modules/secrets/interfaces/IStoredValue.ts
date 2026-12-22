import type { IEncryptedValue } from "./IEncryptedValue.ts";

/** The stored value of a secret of the internal store. */
export interface IStoredValue extends IEncryptedValue {
  /** The secret. */
  readonly secretId: string;
  /** The version of the value. */
  readonly version: number;
}
