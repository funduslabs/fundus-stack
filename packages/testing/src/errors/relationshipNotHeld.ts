import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * `403` `permission_not_held`.
 *
 * @param detail - The text that tells the caller which permission is missing.
 * @returns The `permission_not_held` error.
 */
export function relationshipNotHeld(detail: string): IFakeError {
  return { code: "permission_not_held", detail };
}
