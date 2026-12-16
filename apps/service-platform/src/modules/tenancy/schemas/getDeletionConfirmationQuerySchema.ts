import { z } from "zod";

/**
 * Query parameters of `getDeletionConfirmation` (GET /deletion-confirmations/{eventType}).
 */
export const getDeletionConfirmationQuerySchema = z.object({
  "fields[deletion-confirmations]": z.string().optional(),
});
