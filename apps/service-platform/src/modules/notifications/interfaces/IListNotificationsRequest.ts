import type { z } from "zod";
import type { listNotificationsQuerySchema } from "../schemas/listNotificationsQuerySchema.ts";

/** What `listNotificationsHandler` reads from the request. */
export interface IListNotificationsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listNotificationsQuerySchema>;
}
