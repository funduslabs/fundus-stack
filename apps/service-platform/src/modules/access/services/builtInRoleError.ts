import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `built_in_role` of a change a built-in role does not allow.
 *
 * @param detail - What the role does not allow.
 * @param pointer - The JSON pointer of the refused part of the document.
 * @returns The error.
 */
export function builtInRoleError(detail: string, pointer: string): IRequestError {
  return { code: "built_in_role", detail, source: { pointer } };
}
