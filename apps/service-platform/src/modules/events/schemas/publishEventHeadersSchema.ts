import { z } from "zod";

/**
 * Header parameters of `publishEvent` (POST /events).
 */
export const publishEventHeadersSchema = z.object({
  "idempotency-key": z.string().min(1).max(255),
});
