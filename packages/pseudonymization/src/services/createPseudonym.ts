import { randomBytes } from "node:crypto";

/** Lowercase Crockford base32, without `i`, `l`, `o` and `u`. */
const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";

/** Characters after `psn_`: 26 × 5 = 130 random bits. */
const LENGTH = 26;

/**
 * A new random pseudonym, `psn_` and 26 characters of lowercase Crockford
 * base32 from a cryptographically secure source (130 bits). It is neither
 * time-sortable nor derived from the user id.
 *
 * @returns The new pseudonym.
 */
export function createPseudonym(): string {
  const bytes = randomBytes(17);
  let bits = 0n;
  for (const byte of bytes) bits = (bits << 8n) | BigInt(byte);
  let text = "";
  for (let index = 0; index < LENGTH; index += 1) {
    text += ALPHABET[Number((bits >> BigInt(index * 5)) & 31n)];
  }
  return `psn_${text}`;
}
