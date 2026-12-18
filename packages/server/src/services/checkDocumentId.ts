import { err, type IResult, ok } from "@fundusstack/core";
import type { DocumentIdInput } from "../interfaces/DocumentIdInput.ts";
import type { RequestError } from "../interfaces/RequestError.ts";

/**
 * Fails with `422` `validation_failed` (`source.pointer` `/data/id`) when an
 * update document names another resource than the one it is sent to. The
 * API document lists `422` for this on every `PATCH`.
 */
export function checkDocumentId(input: DocumentIdInput): IResult<void, RequestError> {
  if (input.documentId === input.resourceId) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "data.id is not the id of this resource.",
    source: { pointer: "/data/id" },
  });
}
