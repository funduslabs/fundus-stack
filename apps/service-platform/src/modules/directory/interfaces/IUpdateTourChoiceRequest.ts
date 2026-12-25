import type { z } from "zod";
import type { tourChoicesUpdateDocumentSchema } from "../schemas/tourChoicesUpdateDocumentSchema.ts";
import type { updateTourChoiceHeadersSchema } from "../schemas/updateTourChoiceHeadersSchema.ts";

/**
 * What `updateTourChoiceHandler` reads from the request.
 */
export interface IUpdateTourChoiceRequest {
  /** The validated headers. */
  readonly headers: z.infer<typeof updateTourChoiceHeadersSchema>;
  /** The validated request document. */
  readonly body: z.infer<typeof tourChoicesUpdateDocumentSchema>;
}
