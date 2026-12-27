import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { ISecretPlace } from "./ISecretPlace.ts";

/** Input of `encryptValue`. */
export interface IEncryptValueArgs {
  /** The key ring of the tenant. */
  readonly keyRing: IKeyRing;
  /** The row the value will be stored in. */
  readonly place: ISecretPlace;
  /** The value. */
  readonly plaintext: string;
}
