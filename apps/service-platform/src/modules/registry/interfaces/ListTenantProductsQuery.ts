import type { z } from "zod";
import type { listTenantProductsQuerySchema } from "../schemas/listTenantProductsQuerySchema.ts";

/**
 * The validated query parameters of `listTenantProducts`.
 */
export type ListTenantProductsQuery = z.output<typeof listTenantProductsQuerySchema>;
