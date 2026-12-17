import type { z } from "zod";
import type { meUpdateDocumentSchema } from "../schemas/meUpdateDocumentSchema.ts";
import type { updateMeHeadersSchema } from "../schemas/updateMeHeadersSchema.ts";

/**
 * What `updateMeHandler` reads from the request.
 */
export interface UpdateMeRequest {
  /** The validated headers. */
  readonly headers: z.output<typeof updateMeHeadersSchema>;
  /** The validated request document. */
  readonly body: z.output<typeof meUpdateDocumentSchema>;
}
