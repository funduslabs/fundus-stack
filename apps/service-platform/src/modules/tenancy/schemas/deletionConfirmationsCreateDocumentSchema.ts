import { z } from "zod";

/**
 * The OpenAPI component `DeletionConfirmationsCreateDocument`.
 */
export const deletionConfirmationsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("deletion-confirmations"),
    attributes: z.strictObject({
      /** The event the service has handled. */
      eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]),
    }),
  }),
});
