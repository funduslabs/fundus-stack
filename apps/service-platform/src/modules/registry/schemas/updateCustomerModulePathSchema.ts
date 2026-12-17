import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateCustomerModule` (PATCH /organization/customer-modules/{id}).
 */
export const updateCustomerModulePathSchema = z.object({
  id: idSchema,
});
