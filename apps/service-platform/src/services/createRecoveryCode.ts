import { randomBytes } from "node:crypto";
import { encodeBase32 } from "./encodeBase32.ts";

/**
 * Creates one single-use recovery code: 10 random base32 characters,
 * written `XXXXX-XXXXX`. Stored only as `hashToken(normalizeRecoveryCode(code))`.
 *
 * @returns The code as it is shown to the user.
 */
export function createRecoveryCode(): string {
  const characters = encodeBase32(randomBytes(7)).slice(0, 10);
  return `${characters.slice(0, 5)}-${characters.slice(5)}`;
}
