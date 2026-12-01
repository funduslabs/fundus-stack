import type { z } from "zod";
import type { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";

/**
 * What `publishEventHandler` reads from the request.
 */
export interface PublishEventRequest {
  /** The validated request body. */
  readonly body: z.output<typeof eventsCreateDocumentSchema>;
}
