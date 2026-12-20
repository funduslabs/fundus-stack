import { timingSafeEqual } from "node:crypto";

/**
 * Whether two secrets are the same, compared in constant time.
 *
 * @param given - The secret of the request.
 * @param expected - The secret it must be.
 * @returns Whether they are equal.
 */
export function isSameSecret(given: string, expected: string): boolean {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
