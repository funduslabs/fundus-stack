import type { IEncryptedValue } from "./IEncryptedValue.ts";

/** A value ready to be stored, with its HMAC. */
export interface ISealedValue extends IEncryptedValue {
  /** The HMAC of id and value that the events carry. */
  readonly valueHmac: string;
}
