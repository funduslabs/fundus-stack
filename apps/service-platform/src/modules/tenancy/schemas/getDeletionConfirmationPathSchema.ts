import { z } from "zod";

/**
 * Path parameters of `getDeletionConfirmation` (GET /deletion-confirmations/{eventType}).
 */
export const getDeletionConfirmationPathSchema = z.object({
  eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]),
});
