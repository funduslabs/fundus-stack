import { createHash } from "node:crypto";

/**
 * The stable id of an operator (`opr_…`), derived from its address, since
 * operators are configuration and have no row of their own. Used in
 * events instead of the address.
 */
export function operatorIdOf(email: string): string {
  return `opr_${createHash("sha256").update(email.toLowerCase(), "utf8").digest("hex").slice(0, 24)}`;
}
