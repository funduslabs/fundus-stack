import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a wrong, expired or used code, naming the member that held it.
 *
 * @param pointer - The member of the request body that held the code.
 * @returns The error.
 */
export function wrongCodeError(pointer: string): IRequestError {
  return { code: "validation_failed", detail: "The code is not valid.", source: { pointer } };
}
