import { z } from "zod";

/**
 * Header parameters of `createEvent` (POST /events).
 */
export const createEventHeadersSchema = z.object({
  "idempotency-key": z.string().min(1).max(255),
});
