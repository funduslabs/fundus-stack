import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The relationship `serviceAccount` of a customer service: the service
 * account that delivers its events, or `null` for none.
 */
export const customerServiceAccountSchema = z.object({
  data: z.object({ type: z.literal("service-accounts"), id: idSchema }).nullable(),
});
