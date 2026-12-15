import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteCustomerModule` (DELETE /organization/customer-modules/{id}).
 */
export const deleteCustomerModulePathSchema = z.object({
  id: idSchema,
});
