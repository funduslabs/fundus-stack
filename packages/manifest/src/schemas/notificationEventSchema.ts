import { z } from "zod";

/**
 * The event type a notification is created from: `<slug>.<resource>.<event>`,
 * or the `<event_prefix>.<snake_resource>_<past_tense>` of the earlier format.
 */
export const notificationEventSchema: z.ZodString = z
  .string()
  .regex(
    /^(?:[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*|[a-z][a-z0-9]*(?:_[a-z0-9]+)*\.[a-z][a-z0-9]*(?:_[a-z0-9]+)+)$/u,
    "must be <slug>.<resource>.<event>.",
  );
