import type { z } from "zod";
import type { createRelationshipUpdateHeadersSchema } from "../schemas/createRelationshipUpdateHeadersSchema.ts";
import type { relationshipUpdatesCreateDocumentSchema } from "../schemas/relationshipUpdatesCreateDocumentSchema.ts";

/**
 * What `createRelationshipUpdateHandler` reads from the request.
 */
export interface ICreateRelationshipUpdateRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createRelationshipUpdateHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof relationshipUpdatesCreateDocumentSchema>;
}
