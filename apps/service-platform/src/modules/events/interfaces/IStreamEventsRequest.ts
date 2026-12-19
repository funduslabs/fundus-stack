import type { z } from "zod";
import type { IOpenEventStreamArgs } from "./IOpenEventStreamArgs.ts";
import type { streamEventsQuerySchema } from "../schemas/streamEventsQuerySchema.ts";

/**
 * What `streamEventsHandler` reads from the request.
 */
export interface IStreamEventsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof streamEventsQuerySchema>;
  /** identity's `isStreamCredentialOpen`, passed in by the route. */
  readonly isCredentialOpen: IOpenEventStreamArgs["isCredentialOpen"];
}
