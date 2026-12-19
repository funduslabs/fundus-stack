import { randomInt } from "node:crypto";

/** Number of digits of an emailed sign-in code. */
const CODE_DIGITS = 6;

/**
 * Creates the one-time code of a sign-in mail: 6 random digits.
 *
 * @returns The code, with leading zeros.
 */
export function createEmailCode(): string {
  return String(randomInt(0, 10 ** CODE_DIGITS)).padStart(CODE_DIGITS, "0");
}
