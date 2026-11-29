import type { OperationResult } from "../dispatcher/interfaces/OperationResult.ts";
import { applySparseFieldsets } from "./applySparseFieldsets.ts";
import { computeEtag } from "./computeEtag.ts";
import { createResourceDocument } from "./createResourceDocument.ts";
import type { ResourceResultInput } from "./interfaces/ResourceResultInput.ts";

/**
 * The handler result of one resource: the document with the requested
 * sparse fieldsets, and the strong `ETag` of the whole resource, so the tag
 * of a `GET` with `fields[…]` still matches `If-Match` of a later `PATCH`.
 */
export function createResourceResult(input: ResourceResultInput): OperationResult {
  const resource =
    input.fieldsets === undefined
      ? input.resource
      : applySparseFieldsets({ resource: input.resource, fieldsets: input.fieldsets });
  return {
    status: input.status,
    document: createResourceDocument({ resource, ...(input.meta === undefined ? {} : { meta: input.meta }) }),
    headers: { etag: computeEtag(input.resource) },
  };
}
