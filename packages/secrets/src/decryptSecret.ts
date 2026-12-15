import { createDecipheriv } from "node:crypto";
import { FundusError } from "@fundusstack/core";
import { authenticatedDataOf } from "./authenticatedDataOf.ts";
import type { DecryptSecretInput } from "./interfaces/DecryptSecretInput.ts";
import { keyOf } from "./keyOf.ts";
import { parseCiphertext } from "./parseCiphertext.ts";

/**
 * Decrypts a ciphertext made by `encryptSecret` with the key it names,
 * active or older. Throws a `FundusError`: `encryption_key_unknown` when
 * the key ring no longer holds that key, `secret_decryption_failed` when
 * the ciphertext was changed or the associated data differs.
 */
export function decryptSecret(input: DecryptSecretInput): string {
  const parts = parseCiphertext(input.ciphertext);
  const aad = authenticatedDataOf(parts.keyId, input.associatedData);
  const key = keyOf(input.keyRing, parts.keyId);
  if (key === undefined) {
    throw new FundusError("encryption_key_unknown", `The key ring holds no key "${parts.keyId}".`, {
      status: 500,
      details: { keyId: parts.keyId },
    });
  }
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, parts.iv);
    decipher.setAAD(aad);
    decipher.setAuthTag(parts.tag);
    return Buffer.concat([decipher.update(parts.encrypted), decipher.final()]).toString("utf8");
  } catch (error) {
    throw new FundusError(
      "secret_decryption_failed",
      "The secret cannot be decrypted: it was changed or belongs to another record.",
      { status: 500, cause: error },
    );
  }
}
