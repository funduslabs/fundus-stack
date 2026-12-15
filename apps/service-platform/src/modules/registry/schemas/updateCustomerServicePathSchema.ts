import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateCustomerService` (PATCH /organization/customer-services/{id}).
 */
export const updateCustomerServicePathSchema = z.object({
  id: idSchema,
});
