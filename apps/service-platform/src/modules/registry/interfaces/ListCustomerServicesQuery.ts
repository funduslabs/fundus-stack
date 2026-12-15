import type { z } from "zod";
import type { listCustomerServicesQuerySchema } from "../schemas/listCustomerServicesQuerySchema.ts";

/**
 * The validated query parameters of `listCustomerServices`.
 */
export type ListCustomerServicesQuery = z.output<typeof listCustomerServicesQuerySchema>;
