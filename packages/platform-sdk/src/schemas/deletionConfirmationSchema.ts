import { z } from "zod";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";

/**
 * zod schema of a `deletion-confirmations` resource: its attributes with
 * `id`. What a service deletes depends on `confirmedAt`, so an answer
 * without it is no answer.
 */
export const deletionConfirmationSchema: z.ZodType<IDeletionConfirmation> = z.object({
  id: z.string(),
  service: z.string(),
  eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]),
  confirmedAt: z.string().nullable(),
});
