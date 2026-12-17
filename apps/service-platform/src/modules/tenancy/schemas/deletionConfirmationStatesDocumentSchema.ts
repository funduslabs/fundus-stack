import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `DeletionConfirmationStatesDocument`.
 */
export const deletionConfirmationStatesDocumentSchema = z.object({
  data: z.object({
    type: z.literal("deletion-confirmations"),
    id: idSchema,
    attributes: z.object({
      service: z.string().optional(),
      eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]).optional(),
      confirmedAt: timestampSchema.nullable().optional(),
    }),
  }),
});
