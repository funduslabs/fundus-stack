import { z } from "zod";

/**
 * Query parameters of `streamEvents` (GET /events).
 */
export const streamEventsQuerySchema = z.object({
  /**
   * Comma-separated event types, wildcards allowed (`gateway.*`).
   */
  types: z.string().optional(),
});
