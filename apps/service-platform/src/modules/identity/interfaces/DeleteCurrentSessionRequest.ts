import type { z } from "zod";
import type { deleteCurrentSessionHeadersSchema } from "../schemas/deleteCurrentSessionHeadersSchema.ts";

/**
 * What `deleteCurrentSessionHandler` reads from the request.
 */
export interface DeleteCurrentSessionRequest {
  /** The validated headers. */
  readonly headers: z.output<typeof deleteCurrentSessionHeadersSchema>;
}
