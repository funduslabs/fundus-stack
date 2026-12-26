import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { CIPHERTEXT_VERSION } from "../constants/CIPHERTEXT_VERSION.ts";
import type { ICiphertextParts } from "../interfaces/ICiphertextParts.ts";
import { IV_BYTES } from "../constants/IV_BYTES.ts";

/** Bytes of the GCM authentication tag. */
const TAG_BYTES = 16;

const PART_PATTERN = /^[A-Za-z0-9_-]*$/;

/**
 * Splits a ciphertext into its parts; a malformed one throws
 * `secret_decryption_failed`.
 *
 * @param ciphertext - The text made by `encryptSecret`: `v1.<keyId>.<iv>.<tag>.<ciphertext>`.
 * @returns The key id and the decoded bytes, or `secret_decryption_failed` for a malformed ciphertext.
 */
export function parseCiphertext(
  ciphertext: string,
): IResult<ICiphertextParts, IError<"secret_decryption_failed">> {
  const result = partsOf(ciphertext);
  if (result === undefined || result.iv.length !== IV_BYTES || result.tag.length !== TAG_BYTES) {
    return err({ code: "secret_decryption_failed", detail: "The ciphertext is malformed." });
  }
  return ok(result);
}

/** The decoded parts of a ciphertext of the current version, before their lengths are checked. */
function partsOf(ciphertext: string): ICiphertextParts | undefined {
  const parts = ciphertext.split(".");
  const [version, keyId = "", iv = "", tag = "", encrypted = ""] = parts;
  const isValid =
    parts.length === 5 &&
    version === CIPHERTEXT_VERSION &&
    keyId !== "" &&
    parts.every((part) => PART_PATTERN.test(part));
  if (!isValid) return undefined;
  return {
    keyId,
    iv: Buffer.from(iv, "base64url"),
    tag: Buffer.from(tag, "base64url"),
    encrypted: Buffer.from(encrypted, "base64url"),
  };
}
