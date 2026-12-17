import type { z } from "zod";
import type { OpenEventStreamInput } from "./OpenEventStreamInput.ts";
import type { streamEventsQuerySchema } from "../schemas/streamEventsQuerySchema.ts";

/**
 * What `streamEventsHandler` reads from the request.
 */
export interface StreamEventsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof streamEventsQuerySchema>;
  /** identity's `isStreamCredentialOpen`, passed in by the route. */
  readonly isCredentialOpen: OpenEventStreamInput["isCredentialOpen"];
}
