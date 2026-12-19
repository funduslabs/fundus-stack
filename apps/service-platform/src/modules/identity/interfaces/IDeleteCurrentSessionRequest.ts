import type { z } from "zod";
import type { deleteCurrentSessionHeadersSchema } from "../schemas/deleteCurrentSessionHeadersSchema.ts";

/**
 * What `deleteCurrentSessionHandler` reads from the request.
 */
export interface IDeleteCurrentSessionRequest {
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteCurrentSessionHeadersSchema>;
}
