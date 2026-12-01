/**
 * What `encryptSecret` and `decryptSecret` work on.
 */
export interface SecretCipherInput {
  /** The key: base64 of 32 bytes (`platform.mfa.encryptionKey`). */
  readonly key: string;
  /** The plain secret to encrypt, or the stored value to decrypt. */
  readonly value: string;
}
