import type { z } from "zod";
import type { getNotificationQuerySchema } from "../schemas/getNotificationQuerySchema.ts";
import type { notificationPathSchema } from "../schemas/notificationPathSchema.ts";

/** What `getNotificationHandler` reads from the request. */
export interface IGetNotificationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof notificationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getNotificationQuerySchema>;
}
