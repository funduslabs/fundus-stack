import type { IFakeError } from "../interfaces/IFakeError.ts";

/** `403` `permission_not_held`. */
export function relationshipNotHeld(detail: string): IFakeError {
  return { code: "permission_not_held", detail };
}
