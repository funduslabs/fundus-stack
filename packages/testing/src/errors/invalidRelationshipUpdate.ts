import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * `400` `invalid_request` at a pointer.
 *
 * @param pointer - The JSON pointer of the member of the request that is wrong.
 * @param detail - The text that tells the caller what is wrong there.
 * @returns The `invalid_request` error with `source.pointer` set.
 */
export function invalidRelationshipUpdate(pointer: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}
