import { createDecipheriv } from "node:crypto";
import type { SecretCipherInput } from "./interfaces/SecretCipherInput.ts";

/**
 * Decrypts a value made by `encryptSecret` with the same key. A changed
 * value or another key throws.
 */
export function decryptSecret(input: SecretCipherInput): string {
  const [iv = "", tag = "", ciphertext = ""] = input.value.split(".");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(input.key, "base64"),
    Buffer.from(iv, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertext, "base64url")), decipher.final()]).toString(
    "utf8",
  );
}
