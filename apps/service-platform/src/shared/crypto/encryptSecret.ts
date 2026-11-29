import { createCipheriv, randomBytes } from "node:crypto";
import type { SecretCipherInput } from "./interfaces/SecretCipherInput.ts";

/**
 * Encrypts a secret for storage (authenticator secrets) with AES-256-GCM
 * and the installation key `platform.mfa.encryptionKey`. The result is
 * `<iv>.<tag>.<ciphertext>`, base64url.
 */
export function encryptSecret(input: SecretCipherInput): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(input.key, "base64"), iv);
  const ciphertext = Buffer.concat([cipher.update(input.value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");
}
