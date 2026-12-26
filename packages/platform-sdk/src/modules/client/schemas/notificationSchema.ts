import { z } from "zod";
import type { INotification } from "../interfaces/INotification.ts";

/** zod schema of a `notifications` resource: its attributes with `id`. */
export const notificationSchema: z.ZodType<INotification> = z.object({
  id: z.string(),
  eventType: z.string().exactOptional(),
  title: z.string().exactOptional(),
  body: z.string().exactOptional(),
  link: z.string().exactOptional(),
  isRead: z.boolean().exactOptional(),
  createdAt: z.string().exactOptional(),
});
