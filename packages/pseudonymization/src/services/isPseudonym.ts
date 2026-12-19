import { PSEUDONYM_PATTERN } from "../constants/PSEUDONYM_PATTERN.ts";

/**
 * Whether a value has the form of a pseudonym (`psn_` and 26 lowercase Crockford base32 characters).
 *
 * @param value - The value to test.
 * @returns `true` for a pseudonym; it narrows the value to a string.
 */
export function isPseudonym(value: unknown): value is string {
  return typeof value === "string" && PSEUDONYM_PATTERN.test(value);
}
