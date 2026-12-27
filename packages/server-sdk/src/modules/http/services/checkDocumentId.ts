import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ICheckDocumentIdArgs } from "../interfaces/ICheckDocumentIdArgs.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Fails with `422` `validation_failed` (`source.pointer` `/data/id`) when an
 * update document names another resource than the one it is sent to. The
 * API document lists `422` for this on every `PATCH`.
 *
 * @param input - The `id` the document names and the `id` of the resource in the path.
 * @returns Nothing when both are the same, or `validation_failed` (`422`) when they differ.
 */
export function checkDocumentId(input: ICheckDocumentIdArgs): IResult<void, IRequestError> {
  if (input.documentId === input.resourceId) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "data.id is not the id of this resource.",
    source: { pointer: "/data/id" },
  });
}
