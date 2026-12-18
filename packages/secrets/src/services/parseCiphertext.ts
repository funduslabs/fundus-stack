import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { ciphertextVersion } from "../constants/ciphertextVersion.ts";
import type { CiphertextParts } from "../interfaces/CiphertextParts.ts";
import { ivBytes } from "../constants/ivBytes.ts";

/** Bytes of the GCM authentication tag. */
const TAG_BYTES = 16;

const PART_PATTERN = /^[A-Za-z0-9_-]*$/;

/**
 * Splits a ciphertext into its parts; a malformed one throws
 * `secret_decryption_failed`.
 */
export function parseCiphertext(
  ciphertext: string,
): IResult<CiphertextParts, IError<"secret_decryption_failed">> {
  const parts = ciphertext.split(".");
  const [version, keyId = "", iv = "", tag = "", encrypted = ""] = parts;
  const valid =
    parts.length === 5 &&
    version === ciphertextVersion &&
    keyId !== "" &&
    parts.every((part) => PART_PATTERN.test(part));
  const result = valid
    ? {
        keyId,
        iv: Buffer.from(iv, "base64url"),
        tag: Buffer.from(tag, "base64url"),
        encrypted: Buffer.from(encrypted, "base64url"),
      }
    : undefined;
  if (result === undefined || result.iv.length !== ivBytes || result.tag.length !== TAG_BYTES) {
    return err({ code: "secret_decryption_failed", detail: "The ciphertext is malformed." });
  }
  return ok(result);
}
