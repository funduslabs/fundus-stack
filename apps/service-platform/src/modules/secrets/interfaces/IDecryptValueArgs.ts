import type { IKeyRing } from "@fundusstack/secrets";
import type { IEncryptedValue } from "./IEncryptedValue.ts";
import type { ISecretPlace } from "./ISecretPlace.ts";

/** Input of `decryptValue`. */
export interface IDecryptValueArgs {
  /** The key ring of the tenant. */
  readonly keyRing: IKeyRing;
  /** The row the value is stored in. */
  readonly place: ISecretPlace;
  /** The stored value. */
  readonly encrypted: IEncryptedValue;
}
