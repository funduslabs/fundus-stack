import type { z } from "zod";
import type { customerModulesCreateDocumentSchema } from "../schemas/customerModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /organization/customer-modules`.
 */
export type ICreateCustomerModuleInput = z.infer<
  typeof customerModulesCreateDocumentSchema
>["data"]["attributes"];
