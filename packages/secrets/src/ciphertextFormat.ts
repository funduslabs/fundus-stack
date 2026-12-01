import { FundusError } from "@funduslabs/core";
import type { AssociatedData } from "./interfaces/AssociatedData.ts";

/** Version tag that starts every ciphertext. */
export const CIPHERTEXT_VERSION = "v1";

/** Bytes of the random initialisation vector of AES-256-GCM. */
export const IV_BYTES = 12;

/** Bytes of the GCM authentication tag. */
const TAG_BYTES = 16;

const PART_PATTERN = /^[A-Za-z0-9_-]*$/;

/** The parts of a ciphertext `v1.<keyId>.<iv>.<tag>.<ciphertext>`. */
interface CiphertextParts {
  readonly keyId: string;
  readonly iv: Buffer;
  readonly tag: Buffer;
  readonly encrypted: Buffer;
}

/** Splits a ciphertext into its parts; a malformed one throws `secret_decryption_failed`. */
export function parseCiphertext(ciphertext: string): CiphertextParts {
  const parts = ciphertext.split(".");
  const [version, keyId = "", iv = "", tag = "", encrypted = ""] = parts;
  const valid =
    parts.length === 5 &&
    version === CIPHERTEXT_VERSION &&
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
  if (result === undefined || result.iv.length !== IV_BYTES || result.tag.length !== TAG_BYTES) {
    throw new FundusError("secret_decryption_failed", "The ciphertext is malformed.", { status: 500 });
  }
  return result;
}

/**
 * The additional authenticated data of AES-256-GCM: the version, the key
 * id and the caller's associated data with sorted keys, so neither the
 * key id nor the binding can be changed without failing decryption.
 */
export function authenticatedDataOf(keyId: string, associatedData: AssociatedData): Buffer {
  const entries = Object.entries(associatedData).toSorted(([left], [right]) => (left < right ? -1 : 1));
  if (entries.length === 0) {
    throw new FundusError(
      "internal",
      "associatedData needs at least one entry, e.g. the tenant and record id.",
    );
  }
  return Buffer.from(JSON.stringify([CIPHERTEXT_VERSION, keyId, entries]), "utf8");
}
