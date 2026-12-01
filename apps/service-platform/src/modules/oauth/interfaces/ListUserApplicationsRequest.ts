import type { z } from "zod";
import type { listUserApplicationsPathSchema } from "../schemas/listUserApplicationsPathSchema.ts";
import type { listUserApplicationsQuerySchema } from "../schemas/listUserApplicationsQuerySchema.ts";

/**
 * What `listUserApplicationsHandler` reads from the request.
 */
export interface ListUserApplicationsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserApplicationsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listUserApplicationsQuerySchema>;
}
