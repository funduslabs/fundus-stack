import type { z } from "zod";
import type { getNotificationQuerySchema } from "../schemas/getNotificationQuerySchema.ts";
import type { notificationPathSchema } from "../schemas/notificationPathSchema.ts";

/** What `getNotificationHandler` reads from the request. */
export interface GetNotificationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof notificationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getNotificationQuerySchema>;
}
