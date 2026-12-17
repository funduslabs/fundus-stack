import { expiryOf } from "./expiryOf.ts";

/**
 * Whether a date input holds something that is not a date (`10000-01-01`); empty is no date, not an invalid one.
 *
 * @param date The value of the date input.
 * @returns Whether it is invalid.
 */
export function isInvalidDate(date: string): boolean {
  return date !== "" && expiryOf(date).expiresAt === undefined;
}
