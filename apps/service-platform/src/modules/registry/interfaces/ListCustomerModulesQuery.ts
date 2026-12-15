import type { z } from "zod";
import type { listCustomerModulesQuerySchema } from "../schemas/listCustomerModulesQuerySchema.ts";

/**
 * The validated query parameters of `listCustomerModules`.
 */
export type ListCustomerModulesQuery = z.output<typeof listCustomerModulesQuerySchema>;
