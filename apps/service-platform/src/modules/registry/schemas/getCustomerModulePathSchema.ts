import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getCustomerModule` (GET /organization/customer-modules/{id}).
 */
export const getCustomerModulePathSchema = z.object({
  id: idSchema,
});
