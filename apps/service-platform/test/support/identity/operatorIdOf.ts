import { createHash } from "node:crypto";

/**
 * The id the service derives from the address of an operator
 * (`operatorIdOf` of the identity module), which is the operator's subject in
 * SpiceDB and in the sessions: the tests compute it the same way to look for
 * what the service wrote.
 */
export function operatorIdOf(email: string): string {
  const hash = createHash("sha256").update(email.toLowerCase(), "utf8").digest("hex");
  return `00000000-0000-7${hash.slice(0, 3)}-8${hash.slice(3, 6)}-${hash.slice(6, 18)}`;
}
