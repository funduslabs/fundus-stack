import { z } from "zod";

/**
 * Header parameters of `createDemoContactRequest` (`POST /organization/demo-contact-requests`).
 */
export const createDemoContactRequestHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
