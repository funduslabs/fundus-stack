import { createCipheriv, randomBytes } from "node:crypto";
import { err, type IResult, ok } from "@fundusstack/core";
import { authenticatedDataOf } from "./authenticatedDataOf.ts";
import { ciphertextVersion } from "../constants/ciphertextVersion.ts";
import type { EncryptSecretInput } from "../interfaces/EncryptSecretInput.ts";
import type { SecretError } from "../interfaces/SecretError.ts";
import { ivBytes } from "../constants/ivBytes.ts";
import { keyOf } from "./keyOf.ts";

/**
 * Encrypts a secret for storage with AES-256-GCM and the active key of the
 * key ring, bound to `associatedData` (e.g. tenant and record id). The
 * result is `v1.<keyId>.<iv>.<tag>.<ciphertext>`, base64url, and holds no
 * associated data: `decryptSecret` needs it again.
 */
export function encryptSecret(input: EncryptSecretInput): IResult<string, SecretError> {
  const keyId = input.keyRing.activeKeyId;
  const aad = authenticatedDataOf(keyId, input.associatedData);
  if (!aad.isOk) return aad;
  const key = keyOf(input.keyRing, keyId);
  if (!key.isOk) return key;
  // The active key of a key ring made by createKeyRing is always one of its keys.
  if (key.value === undefined)
    return err({ code: "encryption_key_unknown", detail: `The key ring holds no key "${keyId}".` });
  const iv = randomBytes(ivBytes);
  const cipher = createCipheriv("aes-256-gcm", key.value, iv);
  cipher.setAAD(aad.value);
  const encrypted = Buffer.concat([cipher.update(input.plaintext, "utf8"), cipher.final()]);
  const parts = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url"));
  return ok([ciphertextVersion, keyId, ...parts].join("."));
}
