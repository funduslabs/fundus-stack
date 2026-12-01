import { createCipheriv, randomBytes } from "node:crypto";
import { authenticatedDataOf } from "./authenticatedDataOf.ts";
import { ciphertextVersion } from "./ciphertextVersion.ts";
import type { EncryptSecretInput } from "./interfaces/EncryptSecretInput.ts";
import { ivBytes } from "./ivBytes.ts";
import { keyOf } from "./keyOf.ts";

/**
 * Encrypts a secret for storage with AES-256-GCM and the active key of the
 * key ring, bound to `associatedData` (e.g. tenant and record id). The
 * result is `v1.<keyId>.<iv>.<tag>.<ciphertext>`, base64url, and holds no
 * associated data: `decryptSecret` needs it again.
 */
export function encryptSecret(input: EncryptSecretInput): string {
  const keyId = input.keyRing.activeKeyId;
  const aad = authenticatedDataOf(keyId, input.associatedData);
  const iv = randomBytes(ivBytes);
  const cipher = createCipheriv("aes-256-gcm", keyOf(input.keyRing, keyId) as Buffer, iv);
  cipher.setAAD(aad);
  const encrypted = Buffer.concat([cipher.update(input.plaintext, "utf8"), cipher.final()]);
  const parts = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url"));
  return [ciphertextVersion, keyId, ...parts].join(".");
}
