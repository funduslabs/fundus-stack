import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteCustomerService` (DELETE /organization/customer-services/{id}).
 */
export const deleteCustomerServicePathSchema = z.object({
  id: idSchema,
});
