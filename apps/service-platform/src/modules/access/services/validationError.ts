import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` `validation_failed` of one entry of the request document.
 *
 * @param detail - What is wrong with the entry.
 * @param pointer - The JSON pointer of the entry.
 * @returns The error.
 */
export function validationError(detail: string, pointer: string): IRequestError {
  return { code: "validation_failed", detail, source: { pointer } };
}
