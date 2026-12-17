import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `DeletionConfirmationsDocument`.
 */
export const deletionConfirmationsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("deletion-confirmations"),
    id: idSchema,
    attributes: z.object({
      service: z.string(),
      eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]),
      confirmedAt: timestampSchema,
    }),
  }),
});
