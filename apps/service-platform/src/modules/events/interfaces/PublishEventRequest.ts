import type { z } from "zod";
import type { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";
import type { publishEventHeadersSchema } from "../schemas/publishEventHeadersSchema.ts";

/**
 * What `publishEventHandler` reads from the request.
 */
export interface PublishEventRequest {
  /** The validated request headers. */
  readonly headers: z.output<typeof publishEventHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof eventsCreateDocumentSchema>;
}
