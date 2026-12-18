import { createCipheriv, randomBytes } from "node:crypto";
import { ciphertextVersion } from "./constants/ciphertextVersion.ts";
import { NONCE_BYTES } from "./constants/NONCE_BYTES.ts";
import { TAG_BYTES } from "./constants/TAG_BYTES.ts";
import type { SubjectRow } from "./interfaces/SubjectRow.ts";
import { associatedDataOf } from "./services/associatedDataOf.ts";
import { rowKeyOf } from "./services/rowKeyOf.ts";

/**
 * Encrypts a user id for the `subject` column: AES-256-GCM under the row
 * key (HKDF of the tenant key version's encryption key and the pseudonym),
 * a fresh nonce, and the row as associated data. Result
 * `v1.<nonce>.<ciphertext and tag>`, base64url.
 */
export function encryptSubject(tenantKey: Uint8Array, row: SubjectRow, userId: string): string {
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", rowKeyOf(tenantKey, row), nonce, { authTagLength: TAG_BYTES });
  cipher.setAAD(associatedDataOf(row));
  const sealed = Buffer.concat([cipher.update(userId, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return [ciphertextVersion, nonce.toString("base64url"), sealed.toString("base64url")].join(".");
}
