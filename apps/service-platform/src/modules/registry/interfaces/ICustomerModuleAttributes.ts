import type { z } from "zod";
import type { customerModulesCreateDocumentSchema } from "../schemas/customerModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /organization/customer-modules`.
 */
export type ICustomerModuleAttributes =
  z.infer<typeof customerModulesCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
