import { SIGN_INS_PATH } from "../constants/SIGN_INS_PATH.ts";

/**
 * The path of a sign-in, or of an operation on it.
 *
 * @param id The id of the sign-in.
 * @param operation The operation, e.g. `verify-email-code`.
 * @returns The path.
 */
export function signInPathOf(id: string, operation?: string): string {
  return `${SIGN_INS_PATH}/${encodeURIComponent(id)}${operation === undefined ? "" : `/${operation}`}`;
}
