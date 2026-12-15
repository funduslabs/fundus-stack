import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getCustomerService` (GET /organization/customer-services/{id}).
 */
export const getCustomerServicePathSchema = z.object({
  id: idSchema,
});
