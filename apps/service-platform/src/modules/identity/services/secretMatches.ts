import { createHash, timingSafeEqual } from "node:crypto";
import type { ISecretComparison } from "../interfaces/ISecretComparison.ts";

/**
 * Compares a presented secret with the configured one in constant time.
 *
 * @param input - The presented and the expected secret.
 * @returns `true` when they are equal.
 */
export function secretMatches(input: ISecretComparison): boolean {
  return timingSafeEqual(digestOf(input.presented), digestOf(input.expected));
}

/** SHA-256 of a secret, so both sides have the same length. */
function digestOf(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}
