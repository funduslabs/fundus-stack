/**
 * The data keys that encrypt stored secrets: one active key that encrypts,
 * older keys that only decrypt. Made by `createKeyRing` or `keyRingSchema`;
 * the key material is not reachable from this object, so logging or
 * serialising a key ring never reveals a key.
 */
export interface IKeyRing {
  /** Id of the key new ciphertexts are encrypted with. */
  readonly activeKeyId: string;
  /** Ids of every key in the ring, the active one included. */
  readonly keyIds: readonly string[];
}
