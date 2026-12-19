import { createCipheriv, randomBytes } from "node:crypto";
import { CIPHERTEXT_VERSION } from "../constants/CIPHERTEXT_VERSION.ts";
import { NONCE_BYTES } from "../constants/NONCE_BYTES.ts";
import { TAG_BYTES } from "../constants/TAG_BYTES.ts";
import type { ISubjectRow } from "../interfaces/ISubjectRow.ts";
import { associatedDataOf } from "./associatedDataOf.ts";
import { rowKeyOf } from "./rowKeyOf.ts";

/**
 * Encrypts a user id for the `subject` column: AES-256-GCM under the row
 * key (HKDF of the tenant key version's encryption key and the pseudonym),
 * a fresh nonce, and the row as associated data. Result
 * `v1.<nonce>.<ciphertext and tag>`, base64url.
 *
 * @param tenantKey - The tenant key of the row's key version.
 * @param row - The row the ciphertext is bound to.
 * @param userId - The user id to encrypt.
 * @returns The `subject` value to store.
 */
export function encryptSubject(tenantKey: Uint8Array, row: ISubjectRow, userId: string): string {
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", rowKeyOf(tenantKey, row), nonce, { authTagLength: TAG_BYTES });
  cipher.setAAD(associatedDataOf(row));
  const sealed = Buffer.concat([cipher.update(userId, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return [CIPHERTEXT_VERSION, nonce.toString("base64url"), sealed.toString("base64url")].join(".");
}
