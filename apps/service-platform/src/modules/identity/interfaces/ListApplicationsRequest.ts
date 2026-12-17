import type { z } from "zod";
import type { listApplicationsQuerySchema } from "../schemas/listApplicationsQuerySchema.ts";

/**
 * What `listApplicationsHandler` reads from the request.
 */
export interface ListApplicationsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listApplicationsQuerySchema>;
}
