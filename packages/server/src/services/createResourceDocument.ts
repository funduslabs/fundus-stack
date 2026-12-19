import type { IResourceDocument } from "../interfaces/IResourceDocument.ts";
import type { ICreateResourceDocumentArgs } from "../interfaces/ICreateResourceDocumentArgs.ts";

/**
 * Creates a JSON:API document for one resource. `included` and `meta` are
 * left out when empty.
 *
 * @param input - The resource, the included resources and the meta information.
 * @returns The resource document.
 */
export function createResourceDocument(input: ICreateResourceDocumentArgs): IResourceDocument {
  return {
    data: input.resource,
    ...(input.included && input.included.length > 0 ? { included: input.included } : {}),
    ...(input.meta ? { meta: input.meta } : {}),
  };
}
