import type { z } from "zod";
import type { listRelationshipsQuerySchema } from "../schemas/listRelationshipsQuerySchema.ts";
import type { listRelationshipsHeadersSchema } from "../schemas/listRelationshipsHeadersSchema.ts";

/**
 * What `listRelationshipsHandler` reads from the request.
 */
export interface IListRelationshipsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listRelationshipsQuerySchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof listRelationshipsHeadersSchema>;
}
