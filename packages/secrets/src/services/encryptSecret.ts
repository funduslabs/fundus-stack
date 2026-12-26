import { createCipheriv, randomBytes } from "node:crypto";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { authenticatedDataOf } from "./authenticatedDataOf.ts";
import { CIPHERTEXT_VERSION } from "../constants/CIPHERTEXT_VERSION.ts";
import type { IEncryptSecretArgs } from "../interfaces/IEncryptSecretArgs.ts";
import type { ISecretError } from "../interfaces/ISecretError.ts";
import { IV_BYTES } from "../constants/IV_BYTES.ts";
import { keyOf } from "./keyOf.ts";

/**
 * Encrypts a secret for storage with AES-256-GCM and the active key of the
 * key ring, bound to `associatedData` (e.g. tenant and record id). The
 * result is `v1.<keyId>.<iv>.<tag>.<ciphertext>`, base64url, and holds no
 * associated data: `decryptSecret` needs it again.
 *
 * @param input - The key ring, the plaintext and the associated data to bind the ciphertext to.
 * @returns The ciphertext text, or `encryption_key_unknown` when the active key is missing.
 */
export function encryptSecret(input: IEncryptSecretArgs): IResult<string, ISecretError> {
  const keyId = input.keyRing.activeKeyId;
  const aad = authenticatedDataOf(keyId, input.associatedData);
  if (!aad.isOk) return aad;
  const key = keyOf(input.keyRing, keyId);
  if (!key.isOk) return key;
  // The active key of a key ring made by createKeyRing is always one of its keys.
  if (key.value === undefined)
    return err({ code: "encryption_key_unknown", detail: `The key ring holds no key "${keyId}".` });
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key.value, iv);
  cipher.setAAD(aad.value);
  const encrypted = Buffer.concat([cipher.update(input.plaintext, "utf8"), cipher.final()]);
  const parts = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url"));
  return ok([CIPHERTEXT_VERSION, keyId, ...parts].join("."));
}
