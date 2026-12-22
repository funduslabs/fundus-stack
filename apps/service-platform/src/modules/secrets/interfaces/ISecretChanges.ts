import type { IEncryptedValue } from "./IEncryptedValue.ts";

/** What an update changes in the row of a secret. */
export interface ISecretChanges extends Partial<IEncryptedValue> {
  /** The new description. */
  readonly description?: string;
  /** The HMAC of the new value. */
  readonly valueHmac?: string;
}
