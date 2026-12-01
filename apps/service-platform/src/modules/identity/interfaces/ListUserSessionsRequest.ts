import type { z } from "zod";
import type { listUserSessionsPathSchema } from "../schemas/listUserSessionsPathSchema.ts";
import type { listUserSessionsQuerySchema } from "../schemas/listUserSessionsQuerySchema.ts";

/**
 * What `listUserSessionsHandler` reads from the request.
 */
export interface ListUserSessionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserSessionsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listUserSessionsQuerySchema>;
}
