import { z } from "zod";

/**
 * Path parameters of `getDeletionConfirmation` (GET /deletion-confirmations/{id}); the id is the event type.
 */
export const getDeletionConfirmationPathSchema = z.object({
  id: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]),
});
