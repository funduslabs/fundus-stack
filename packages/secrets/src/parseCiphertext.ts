import { FundusError } from "@fundusstack/core";
import { ciphertextVersion } from "./ciphertextVersion.ts";
import type { CiphertextParts } from "./interfaces/CiphertextParts.ts";
import { ivBytes } from "./ivBytes.ts";

/** Bytes of the GCM authentication tag. */
const TAG_BYTES = 16;

const PART_PATTERN = /^[A-Za-z0-9_-]*$/;

/**
 * Splits a ciphertext into its parts; a malformed one throws
 * `secret_decryption_failed`.
 */
export function parseCiphertext(ciphertext: string): CiphertextParts {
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
    throw new FundusError("secret_decryption_failed", "The ciphertext is malformed.", { status: 500 });
  }
  return result;
}
