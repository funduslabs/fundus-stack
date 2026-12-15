import type { z } from "zod";
import type { customerModulesCreateDocumentSchema } from "../schemas/customerModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /organization/customer-modules`.
 */
export type CreateCustomerModuleInput = z.output<
  typeof customerModulesCreateDocumentSchema
>["data"]["attributes"];
