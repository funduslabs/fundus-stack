import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { attemptSync, err, type IError, type IResult } from "@fundusstack/core";
import { deriveKey } from "./deriveKey.ts";
import { lengthPrefixed } from "./lengthPrefixed.ts";
import { ciphertextVersion, schemeLabel } from "./scheme.ts";

/** Bytes of the random GCM nonce. */
const NONCE_BYTES = 12;

/** Bytes of the GCM authentication tag. */
const TAG_BYTES = 16;

/** Where a `subject` belongs: tenant, pseudonym and key version of its row. */
export interface SubjectRow {
  readonly tenantId: string;
  readonly pseudonym: string;
  readonly keyVersion: number;
}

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

/** Decrypts a `subject`; a value that does not belong to the row or key throws `pseudonym_decryption_failed`. */
export function decryptSubject(
  tenantKey: Uint8Array,
  row: SubjectRow,
  subject: string,
): IResult<string, IError<"pseudonym_decryption_failed">> {
  const [version, nonceText, sealedText, ...rest] = subject.split(".");
  const nonce = Buffer.from(nonceText ?? "", "base64url");
  const sealed = Buffer.from(sealedText ?? "", "base64url");
  if (
    version !== ciphertextVersion ||
    rest.length > 0 ||
    nonce.length !== NONCE_BYTES ||
    sealed.length <= TAG_BYTES
  ) {
    return failed();
  }
  const userId = attemptSync(() => {
    const decipher = createDecipheriv("aes-256-gcm", rowKeyOf(tenantKey, row), nonce, {
      authTagLength: TAG_BYTES,
    });
    decipher.setAAD(associatedDataOf(row));
    decipher.setAuthTag(sealed.subarray(sealed.length - TAG_BYTES));
    return Buffer.concat([
      decipher.update(sealed.subarray(0, sealed.length - TAG_BYTES)),
      decipher.final(),
    ]).toString("utf8");
  });
  return userId.isOk ? userId : failed(userId.error);
}

/** The key of one row: used for this row's encryptions only. */
function rowKeyOf(tenantKey: Uint8Array, row: SubjectRow): Buffer {
  return deriveKey(deriveKey(tenantKey, ["encryption"]), ["row", row.tenantId, row.pseudonym]);
}

/** Scheme, tenant, pseudonym and key version, length-prefixed. */
function associatedDataOf(row: SubjectRow): Buffer {
  return lengthPrefixed([schemeLabel, row.tenantId, row.pseudonym, String(row.keyVersion)]);
}

function failed(cause?: unknown): IResult<never, IError<"pseudonym_decryption_failed">> {
  return err({
    code: "pseudonym_decryption_failed",
    detail: "The mapping row does not decrypt with its key.",
    cause,
  });
}
