/**
 * The parts of a ciphertext `v1.<keyId>.<iv>.<tag>.<ciphertext>`, decoded.
 */
export interface ICiphertextParts {
  /** Id of the key it was encrypted with. */
  readonly keyId: string;
  /** The initialisation vector. */
  readonly iv: Buffer;
  /** The GCM authentication tag. */
  readonly tag: Buffer;
  /** The encrypted secret. */
  readonly encrypted: Buffer;
}
