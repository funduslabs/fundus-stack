import type { ResourceDocument } from "../interfaces/ResourceDocument.ts";
import type { ResourceDocumentInput } from "../interfaces/ResourceDocumentInput.ts";

/**
 * Creates a JSON:API document for one resource. `included` and `meta` are
 * left out when empty.
 */
export function createResourceDocument(input: ResourceDocumentInput): ResourceDocument {
  return {
    data: input.resource,
    ...(input.included && input.included.length > 0 ? { included: input.included } : {}),
    ...(input.meta ? { meta: input.meta } : {}),
  };
}
