import type { FakeError } from "../interfaces/FakeError.ts";

/** `400` `invalid_request` at a pointer. */
export function invalidRelationshipUpdate(pointer: string, detail: string): FakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}
