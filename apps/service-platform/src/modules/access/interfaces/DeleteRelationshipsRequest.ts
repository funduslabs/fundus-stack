import type { z } from "zod";
import type { deleteRelationshipsQuerySchema } from "../schemas/deleteRelationshipsQuerySchema.ts";

/**
 * What `deleteRelationshipsHandler` reads from the request.
 */
export interface DeleteRelationshipsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof deleteRelationshipsQuerySchema>;
}
