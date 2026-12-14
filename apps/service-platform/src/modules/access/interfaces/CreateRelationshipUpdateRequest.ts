import type { z } from "zod";
import type { createRelationshipUpdateHeadersSchema } from "../schemas/createRelationshipUpdateHeadersSchema.ts";
import type { relationshipUpdatesCreateDocumentSchema } from "../schemas/relationshipUpdatesCreateDocumentSchema.ts";

/**
 * What `createRelationshipUpdateHandler` reads from the request.
 */
export interface CreateRelationshipUpdateRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createRelationshipUpdateHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof relationshipUpdatesCreateDocumentSchema>;
}
