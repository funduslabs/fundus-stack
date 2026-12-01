import type { z } from "zod";
import type { updateRelationshipsHeadersSchema } from "../schemas/updateRelationshipsHeadersSchema.ts";
import type { relationshipsPatchSchema } from "../schemas/relationshipsPatchSchema.ts";

/**
 * What `updateRelationshipsHandler` reads from the request.
 */
export interface UpdateRelationshipsRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateRelationshipsHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof relationshipsPatchSchema>;
}
