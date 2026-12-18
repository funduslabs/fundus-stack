import type { FakeError } from "../interfaces/FakeError.ts";

/** `403` `permission_not_held`. */
export function relationshipNotHeld(detail: string): FakeError {
  return { code: "permission_not_held", detail };
}
