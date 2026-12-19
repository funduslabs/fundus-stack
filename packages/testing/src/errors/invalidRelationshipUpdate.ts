import type { IFakeError } from "../interfaces/IFakeError.ts";

/** `400` `invalid_request` at a pointer. */
export function invalidRelationshipUpdate(pointer: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}
