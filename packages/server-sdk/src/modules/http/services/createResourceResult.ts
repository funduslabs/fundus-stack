import type { IOperationResult } from "../interfaces/IOperationResult.ts";
import { applySparseFieldsets } from "./applySparseFieldsets.ts";
import { computeEtag } from "./computeEtag.ts";
import { createResourceDocument } from "./createResourceDocument.ts";
import type { ICreateResourceResultArgs } from "../interfaces/ICreateResourceResultArgs.ts";

/**
 * The handler result of one resource: the document with the requested
 * sparse fieldsets, and the strong `ETag` of the whole resource, so the tag
 * of a `GET` with `fields[…]` still matches `If-Match` of a later `PATCH`.
 *
 * @param input - The resource, the requested fieldsets and the status of the response.
 * @returns The operation result with the document and the `ETag` header.
 */
export function createResourceResult(input: ICreateResourceResultArgs): IOperationResult {
  const shown =
    input.includedRelationships === undefined
      ? input.resource
      : {
          ...input.resource,
          relationships: { ...input.resource.relationships, ...input.includedRelationships },
        };
  const resource =
    input.fieldsets === undefined
      ? shown
      : applySparseFieldsets({ resource: shown, fieldsets: input.fieldsets });
  return {
    status: input.status,
    document: createResourceDocument({
      resource,
      ...(input.included === undefined ? {} : { included: input.included }),
      ...(input.meta === undefined ? {} : { meta: input.meta }),
    }),
    headers: { etag: computeEtag(input.resource) },
  };
}
