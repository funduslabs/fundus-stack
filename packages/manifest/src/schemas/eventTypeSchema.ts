import { z } from "zod";

/** An event type of a product: `<event_prefix>.<snake_resource>_<past_tense>` (ADR G-0014). */
export const eventTypeSchema: z.ZodString = z
  .string()
  .regex(
    /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*\.[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/u,
    "must be <event_prefix>.<snake_resource>_<past_tense>.",
  );
