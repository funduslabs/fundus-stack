import type { z } from "zod";
import type { customerModulesUpdateDocumentSchema } from "../schemas/customerModulesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `CustomerModulesUpdateDocument`, as its zod schema outputs it.
 */
export type ICustomerModulesUpdateDocument = z.infer<typeof customerModulesUpdateDocumentSchema>;
