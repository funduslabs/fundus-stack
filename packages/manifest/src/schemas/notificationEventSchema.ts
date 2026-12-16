import { z } from "zod";

/** The event type a notification is created from: `<slug>.<resource>.<event>`. */
export const notificationEventSchema: z.ZodString = z
  .string()
  .regex(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u, "must be <slug>.<resource>.<event>.");
