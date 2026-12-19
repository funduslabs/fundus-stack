import { createHash } from "node:crypto";

/**
 * The stable id of an operator, derived from its address, since operators
 * are configuration and have no row of their own. Used in events instead of
 * the address. It has the form of a UUIDv7 with the timestamp zero; the
 * other bits come from the SHA-256 of the address.
 *
 * @param email - The operator's address; its case does not matter.
 * @returns The operator id.
 */
export function operatorIdOf(email: string): string {
  const hash = createHash("sha256").update(email.toLowerCase(), "utf8").digest("hex");
  return `00000000-0000-7${hash.slice(0, 3)}-8${hash.slice(3, 6)}-${hash.slice(6, 18)}`;
}
